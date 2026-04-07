import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const merchants = ['Amazon', 'Walmart', 'Target', 'Best Buy', 'Apple', 'Google', 'Microsoft', 'Netflix', 'Uber', 'Lyft', 'Starbucks', 'McDonalds', 'TechCorp', 'FinanceInc', 'ShopOnline'];
const categories = ['Electronics', 'Groceries', 'Clothing', 'Books', 'Entertainment', 'Transportation', 'Food', 'Utilities', 'Health', 'Education'];
const statuses = ['Completed', 'Pending', 'Failed'];
const descriptions = ['Purchase', 'Refund', 'Transfer', 'Payment', 'Subscription', 'Bill', 'Order'];

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString();
}

function generateData() {
  const data = [];
  for (let i = 1; i <= 1000000; i++) {
    data.push({
      id: i,
      date: randomDate(new Date(2020, 0, 1), new Date()),
      merchant: merchants[Math.floor(Math.random() * merchants.length)],
      category: categories[Math.floor(Math.random() * categories.length)],
      amount: Math.floor(Math.random() * 10000) / 100,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      description: descriptions[Math.floor(Math.random() * descriptions.length)]
    });
  }
  return data;
}

const data = generateData();
const filePath = path.join(__dirname, '..', 'public', 'transactions.json');
fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
console.log('Generated 1,000,000 transactions in public/transactions.json');