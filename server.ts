import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import { getDigiflazzProducts, createDigiflazzOrder, checkNickname } from './lib/digiflazz.js';
import { createVIPaymentTransaction } from './lib/vipayment.js';
import { sendOTP } from './lib/fonnte.js';

const __dirname = path.resolve();
const DB_PATH = path.join(__dirname, 'data', 'database.json');
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';

console.log("ENV CHECK:", {
      DIGIFLAZZ_USERNAME: !!process.env.DIGIFLAZZ_USERNAME,
        DIGIFLAZZ_API_KEY: !!process.env.DIGIFLAZZ_API_KEY,
          FONNTE_API_KEY: !!process.env.FONNTE_API_KEY,
            VIPAYMENT_API_KEY: !!process.env.VIPAYMENT_API_KEY,
              VIPAYMENT_MERCHANT_ID: !!process.env.VIPAYMENT_MERCHANT_ID,
                VIPAYMENT_CALLBACK_URL: !!process.env.VIPAYMENT_CALLBACK_URL,
                  ADMIN_PASSWORD: !!process.env.ADMIN_PASSWORD,
                    JWT_SECRET: !!process.env.JWT_SECRET,
});

if (!process.env.JWT_SECRET) {
  console.warn('⚠️ JWT_SECRET is not set. Using default insecure key.');
}

// Helper to read/write DB
const readDB = () => JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
const writeDB = (data: any) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));

async function startServer() {
  const app = express();
  app.use(express.json());

  // --- API ROUTES ---

  // 1. Products
  app.get('/api/products', async (req, res) => {
    try {
      const products = await getDigiflazzProducts();
      const db = readDB();
      const markup = db.settings.markup || 0;
      
      const formattedProducts = products.map((p: any) => ({
        ...p,
        price: p.price + markup
      }));
      
      res.json(formattedProducts);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch products' });
    }
  });

  // 2. Check Nickname
  app.post('/api/check-nickname', async (req, res) => {
    const { game, customer_no } = req.body;
    const result = await checkNickname(game, customer_no);
    res.json(result);
  });

  // 3. Auth: Send OTP
  app.post('/api/send-otp', async (req, res) => {
    const { username, password, phone } = req.body;
    
    // Admin check
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const token = jwt.sign({ phone: 'admin', role: 'admin' }, JWT_SECRET, { expiresIn: '7d' });
      return res.json({ success: true, isAdmin: true, token });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    const db = readDB();
    db.otps = db.otps.filter((o: any) => o.phone !== phone);
    db.otps.push({ phone, otp, expires: Date.now() + 5 * 60 * 1000 });
    writeDB(db);
    
    const result = await sendOTP(phone, otp);
    res.json({ success: !!result, isAdmin: false });
  });

  // 4. Auth: Verify OTP
  app.post('/api/verify-otp', (req, res) => {
    const { phone, otp } = req.body;
    const db = readDB();
    const otpData = db.otps.find((o: any) => o.phone === phone && o.otp === otp && o.expires > Date.now());
    
    if (otpData) {
      const token = jwt.sign({ phone }, JWT_SECRET, { expiresIn: '7d' });
      res.json({ success: true, token });
    } else {
      res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
  });

  // 5. Create Transaction
  app.post('/api/create-transaction', async (req, res) => {
    const { phone, sku, customer_no, amount, customer_name } = req.body;
    const ref_id = 'TRX' + Date.now();
    
    const payment = await createVIPaymentTransaction(amount, ref_id, customer_name);
    
    if (payment && payment.success) {
      const db = readDB();
      db.transactions.push({
        ref_id,
        phone,
        sku,
        customer_no,
        amount,
        status: 'PENDING',
        payment_url: payment.data.checkout_url,
        payment_ref: payment.data.reference,
        created_at: new Date().toISOString()
      });
      writeDB(db);
      res.json({ success: true, data: payment.data });
    } else {
      res.status(500).json({ success: false, message: 'Failed to create payment' });
    }
  });

  // 6. VIPayment Callback (Webhook)
  app.post('/api/vip-callback', async (req, res) => {
    const { merchant_ref, status } = req.body;
    
    if (status === 'PAID') {
      const db = readDB();
      const trxIndex = db.transactions.findIndex((t: any) => t.ref_id === merchant_ref);
      
      if (trxIndex !== -1 && db.transactions[trxIndex].status === 'PENDING') {
        db.transactions[trxIndex].status = 'PAID';
        
        // Process to Digiflazz
        const order = await createDigiflazzOrder(
          db.transactions[trxIndex].ref_id,
          db.transactions[trxIndex].sku,
          db.transactions[trxIndex].customer_no
        );
        
        if (order && order.data) {
          db.transactions[trxIndex].digiflazz_status = order.data.status;
          db.transactions[trxIndex].sn = order.data.sn;
        }
        
        writeDB(db);
      }
    }
    res.json({ success: true });
  });

  // 7. Admin: Get Transactions
  app.get('/api/admin/transactions', (req, res) => {
    // Simple auth check (should use middleware)
    const db = readDB();
    res.json(db.transactions);
  });

  // 8. Admin: Update Settings
  app.post('/api/admin/settings', (req, res) => {
    const { markup } = req.body;
    const db = readDB();
    db.settings.markup = markup;
    writeDB(db);
    res.json({ success: true });
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
