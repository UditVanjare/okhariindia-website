import { Counter } from '../models/Counter.js';

export const generateOrderNumber = async () => {
  const date = new Date();
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const prefix = `OKH-${yy}${mm}${dd}`;

  try {
    const counter = await Counter.findByIdAndUpdate(
      { _id: prefix },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    const seqPadded = String(counter.seq).padStart(4, '0');
    return `${prefix}-${seqPadded}`;
  } catch (error) {
    // Fallback if counter update fails
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `${prefix}-${randomSuffix}`;
  }
};

