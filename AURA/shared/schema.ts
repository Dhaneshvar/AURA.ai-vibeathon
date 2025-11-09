import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, timestamp, decimal, jsonb, index, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const userProfiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique().references(() => users.id),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const places = pgTable("places", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  lat: decimal("lat", { precision: 10, scale: 7 }).notNull(),
  lon: decimal("lon", { precision: 10, scale: 7 }).notNull(),
  sourceId: text("source_id"), // OSM ID or other source identifier
  createdAt: timestamp("created_at").defaultNow(),
});

export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  startedAt: timestamp("started_at").defaultNow(),
  totalKm: decimal("total_km", { precision: 10, scale: 2 }),
  carbonSavedKg: decimal("carbon_saved_kg", { precision: 10, scale: 3 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("trips_user_id_idx").on(table.userId),
  createdAtIdx: index("trips_created_at_idx").on(table.createdAt),
}));

export const tripRoutes = pgTable("trip_routes", {
  id: serial("id").primaryKey(),
  tripId: integer("trip_id").notNull().references(() => trips.id),
  sequence: integer("sequence").notNull(),
  originPlaceId: integer("origin_place_id").references(() => places.id),
  destinationPlaceId: integer("destination_place_id").references(() => places.id),
  routeType: text("route_type").notNull(), // 'eco' or 'heavy'
  distanceKm: decimal("distance_km", { precision: 10, scale: 2 }),
  carbonSavedKg: decimal("carbon_saved_kg", { precision: 10, scale: 3 }),
  geometryJson: jsonb("geometry_json"), // GeoJSON of the route
  label: text("label"), // e.g., "🌱 Eco-Route 1"
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  tripIdIdx: index("trip_routes_trip_id_idx").on(table.tripId),
  tripIdSequenceUniq: uniqueIndex("trip_routes_trip_id_sequence_unique").on(table.tripId, table.sequence),
}));

export const dashboardMetrics = pgTable("dashboard_metrics", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  totalTrips: integer("total_trips").default(0),
  totalKm: decimal("total_km", { precision: 10, scale: 2 }).default('0'),
  totalCarbonSavedKg: decimal("total_carbon_saved_kg", { precision: 10, scale: 3 }).default('0'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdDateUniq: uniqueIndex("dashboard_metrics_user_id_date_unique").on(table.userId, table.date),
}));

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  lat: decimal("lat", { precision: 10, scale: 7 }),
  lon: decimal("lon", { precision: 10, scale: 7 }),
  status: text("status").default('open'), // 'open', 'investigating', 'resolved'
  severity: text("severity"), // 'low', 'medium', 'high', 'critical'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("incidents_user_id_idx").on(table.userId),
  createdAtIdx: index("incidents_created_at_idx").on(table.createdAt),
}));

export const communityPosts = pgTable("community_posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  incidentId: integer("incident_id").references(() => incidents.id),
  title: text("title").notNull(),
  content: text("content"),
  imageUrl: text("image_url"),
  likes: integer("likes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  userIdIdx: index("community_posts_user_id_idx").on(table.userId),
  incidentIdIdx: index("community_posts_incident_id_idx").on(table.incidentId),
  createdAtIdx: index("community_posts_created_at_idx").on(table.createdAt),
}));

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({ id: true, createdAt: true, updatedAt: true });
export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTripSchema = createInsertSchema(trips).omit({ id: true, createdAt: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type UserProfile = typeof userProfiles.$inferSelect;
export type Place = typeof places.$inferSelect;
export type Trip = typeof trips.$inferSelect;
export type TripRoute = typeof tripRoutes.$inferSelect;
export type Incident = typeof incidents.$inferSelect;
export type CommunityPost = typeof communityPosts.$inferSelect;
export type DashboardMetric = typeof dashboardMetrics.$inferSelect;
