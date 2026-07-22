import { randomUUID } from 'crypto';
import { models } from '../models/index.js';

const memoryData = new Map(Object.keys(models).map((collection) => [collection, []]));
const matches = (item, filter = {}) => Object.entries(filter).every(([key, value]) => String(item[key]) === String(value));
const normalize = (item) => item?.toObject ? { ...item.toObject(), id: String(item._id), _id: undefined } : item ? { ...item, id: item.id || item._id } : null;

function memoryRepository() {
  return {
    mode: 'memory',
    async getAll(collection, filter = {}, sort = {}) {
      const rows = memoryData.get(collection).filter((x) => matches(x, filter));
      const [[key, direction] = []] = Object.entries(sort);
      return rows.sort((a, b) => key ? (a[key] > b[key] ? direction : -direction) : 0).map(normalize);
    },
    async getById(collection, id) { return normalize(memoryData.get(collection).find((x) => x.id === String(id))); },
    async getOne(collection, filter) { return normalize(memoryData.get(collection).find((x) => matches(x, filter))); },
    async create(collection, data) {
      const row = { ...data, id: randomUUID(), createdAt: new Date(), updatedAt: new Date() };
      memoryData.get(collection).push(row);
      return normalize(row);
    },
    async updateById(collection, id, updates) {
      const row = memoryData.get(collection).find((x) => x.id === String(id));
      if (!row) return null;
      Object.assign(row, updates, { updatedAt: new Date() });
      return normalize(row);
    },
    async upsert(collection, filter, createData, updateData) {
      const found = await this.getOne(collection, filter);
      return found ? this.updateById(collection, found.id, updateData) : this.create(collection, { ...filter, ...createData });
    },
    async deleteById(collection, id) {
      const rows = memoryData.get(collection); const index = rows.findIndex((x) => x.id === String(id));
      if (index < 0) return false;
      rows.splice(index, 1); return true;
    },
    async deleteWhere(collection, filter) {
      const rows = memoryData.get(collection); const retained = rows.filter((x) => !matches(x, filter));
      const deleted = rows.length - retained.length; memoryData.set(collection, retained); return deleted;
    },
    async count(collection, filter = {}) { return memoryData.get(collection).filter((x) => matches(x, filter)).length; }
  };
}

function mongoRepository() {
  const getModel = (collection) => models[collection];
  return {
    mode: 'mongo',
    async getAll(collection, filter = {}, sort = {}) { return (await getModel(collection).find(filter).sort(sort).lean()).map(normalize); },
    async getById(collection, id) { return normalize(await getModel(collection).findById(id).lean()); },
    async getOne(collection, filter) { return normalize(await getModel(collection).findOne(filter).lean()); },
    async create(collection, data) { return normalize(await getModel(collection).create(data)); },
    async updateById(collection, id, updates) { return normalize(await getModel(collection).findByIdAndUpdate(id, updates, { new: true }).lean()); },
    async upsert(collection, filter, createData, updateData) { return normalize(await getModel(collection).findOneAndUpdate(filter, { $set: updateData, $setOnInsert: createData }, { new: true, upsert: true }).lean()); },
    async deleteById(collection, id) { return Boolean(await getModel(collection).findByIdAndDelete(id)); },
    async deleteWhere(collection, filter) { return (await getModel(collection).deleteMany(filter)).deletedCount; },
    async count(collection, filter = {}) { return getModel(collection).countDocuments(filter); }
  };
}

export const createRepository = (mongoConnected) => mongoConnected ? mongoRepository() : memoryRepository();
