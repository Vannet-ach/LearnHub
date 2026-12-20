import { Router } from "express";
import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      include: { courses: true },
      orderBy: { name: "asc" },
    });
    res.json(categories);
  } catch (error) {
    console.error("GET CATEGORIES ERROR:", error);
    res.status(500).json({ error: "Failed to fetch categories" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid category ID" });
    const category = await prisma.category.findUnique({
      where: { category_id: id },
      include: { courses: true },
    });
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json(category);
  } catch (error) {
    console.error("GET CATEGORY ERROR:", error);
    res.status(500).json({ error: "Failed to fetch category" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ error: "Category name is required" });
    }
    const category = await prisma.category.create({
      data: { name: name.trim(), description: description ?? "" },
    });
    res.status(201).json(category);
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Category name already exists" });
    }
    console.error("CREATE CATEGORY ERROR:", error);
    res.status(500).json({ error: "Failed to create category" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid category ID" });
    const { name, description } = req.body;
    const category = await prisma.category.update({
      where: { category_id: id },
      data: {
        name: name !== undefined ? name.trim() : undefined,
        description,
      },
    });
    res.json(category);
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(409).json({ error: "Category name already exists" });
    }
    console.error("UPDATE CATEGORY ERROR:", error);
    res.status(500).json({ error: "Failed to update category" });
  }
});

router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid category ID" });
    const category = await prisma.category.delete({ where: { category_id: id } });
    res.json(category);
  } catch (error) {
    console.error("DELETE CATEGORY ERROR:", error);
    res.status(500).json({ error: "Failed to delete category" });
  }
});

export default router;