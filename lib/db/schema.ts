import { boolean, pgTable, real, text, timestamp, unique } from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
})

export const household = pgTable('household', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const householdMember = pgTable(
  'household_member',
  {
    id: text('id').primaryKey(),
    householdId: text('household_id').notNull(),
    userId: text('user_id').notNull(),
    role: text('role').notNull().default('MEMBER'),
    joinedAt: timestamp('joined_at').notNull().defaultNow(),
  },
  (table) => [unique().on(table.householdId, table.userId)],
)

export const item = pgTable('item', {
  id: text('id').primaryKey(),
  householdId: text('household_id').notNull(),
  name: text('name').notNull(),
  defaultUnit: text('default_unit').notNull(),
  aisle: text('aisle'),
  minQty: real('min_qty').notNull().default(1),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const inventoryLot = pgTable('inventory_lot', {
  id: text('id').primaryKey(),
  householdId: text('household_id').notNull(),
  itemId: text('item_id').notNull(),
  qty: real('qty').notNull(),
  consumedQty: real('consumed_qty').notNull().default(0),
  unit: text('unit').notNull(),
  expiresAt: timestamp('expires_at'),
  boughtAt: timestamp('bought_at').notNull().defaultNow(),
})

export const groceryEntry = pgTable('grocery_entry', {
  id: text('id').primaryKey(),
  householdId: text('household_id').notNull(),
  itemId: text('item_id'),
  customText: text('custom_text'),
  qty: real('qty'),
  unit: text('unit'),
  aisle: text('aisle'),
  checked: boolean('checked').notNull().default(false),
  source: text('source').notNull().default('manual'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const recipe = pgTable('recipe', {
  id: text('id').primaryKey(),
  householdId: text('household_id').notNull(),
  title: text('title').notNull(),
  stepsMd: text('steps_md').notNull().default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})

export const recipeIngredient = pgTable('recipe_ingredient', {
  id: text('id').primaryKey(),
  recipeId: text('recipe_id').notNull(),
  householdId: text('household_id').notNull(),
  itemId: text('item_id'),
  name: text('name').notNull(),
  qty: real('qty').notNull(),
  unit: text('unit').notNull(),
})
