import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const biz = { type: Schema.Types.ObjectId, required: true, index: true };
const make = (name, def) => model(name, new Schema(def, { timestamps: true }));
export const User = make('User', { business: biz, name: String, businessName: String,
  mobile: { type: String, unique: true }, password: String, role: { type: String, default: 'owner' } });
export const Project = make('Project', { business: biz, client: String, mobile: String, location: String,
  value: Number, types: [String], status: { type: String, default: 'current' },
  payments: [{ amount: Number, date: String, method: String, note: String, by: Schema.Types.ObjectId }],
  history: [{ action: String, by: Schema.Types.ObjectId, at: { type: Date, default: Date.now } }] });
export const Employee = make('Employee', { business: biz, name: String, mobile: String, wage: Number, role: String,
  joined: String, working: { type: Boolean, default: true }, carried: { type: Number, default: 0 },
  settlements: [{ from: String, to: String, date: String, date: String, units: Number, earned: Number, paid: Number, advance: Number, carried: Number, balance: Number }] });
const att = new Schema({ business: biz, employee: biz, date: String, type: String, food: Boolean, bike: Boolean,
  note: String, wage: Number, settled: { type: Boolean, default: false }, by: Schema.Types.ObjectId }, { timestamps: true });
att.index({ business: 1, employee: 1, date: 1 }, { unique: true });
export const Attendance = model('Attendance', att);
export const Money = make('Money', { business: biz, employee: biz, kind: String, amount: Number, date: String,
  method: String, note: String, settled: { type: Boolean, default: false }, by: Schema.Types.ObjectId });
