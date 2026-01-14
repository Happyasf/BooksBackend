import express from "express"
import mysql from "mysql"
import cors from "cors"
import { configDB } from "./configDB.js"

const db = mysql.createConnection(configDB)
const app = express()
const port = 8000

app.use(cors())
app.use(express.json())


app.get("/books/categories", (req, res) => {
  const sql = "SELECT id, name FROM categories ORDER BY name"
  db.query(sql, (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }
    return res.status(200).json(result)
  })
})


app.get("/books", (req, res) => {
  const sql = `
    SELECT
      books.id, books.title, books.author, books.description,
      books.category_id, categories.name AS category_name,
      books.cover, books.rating
    FROM books
    JOIN categories ON books.category_id = categories.id
    ORDER BY books.id DESC
  `
  db.query(sql, (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }
    return res.status(200).json(result)
  })
})


app.get("/books/title/:searchedText", (req, res) => {
  const { searchedText } = req.params

  const sql = `
    SELECT
      books.id, books.title, books.author, books.description,
      books.category_id, categories.name AS category_name,
      books.cover, books.rating
    FROM books
    JOIN categories ON books.category_id = categories.id
    WHERE LOWER(books.title) LIKE CONCAT('%', LOWER(?), '%')
    ORDER BY books.id DESC
  `
  db.query(sql, [searchedText], (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }
    return res.status(200).json(result)
  })
})


app.get("/books/author/:author", (req, res) => {
  const { author } = req.params

  const sql = `
    SELECT
      books.id, books.title, books.author, books.description,
      books.category_id, categories.name AS category_name,
      books.cover, books.rating
    FROM books
    JOIN categories ON books.category_id = categories.id
    WHERE LOWER(books.author) LIKE CONCAT('%', LOWER(?), '%')
    ORDER BY books.id DESC
  `
  db.query(sql, [author], (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }
    return res.status(200).json(result)
  })
})

app.get("/books/categ/:categ", (req, res) => {
  const { categ } = req.params

  const sql = `
    SELECT
      books.id, books.title, books.author, books.description,
      books.category_id, categories.name AS category_name,
      books.cover, books.rating
    FROM books
    JOIN categories ON books.category_id = categories.id
    WHERE LOWER(categories.name) LIKE CONCAT('%', LOWER(?), '%')
    ORDER BY books.id DESC
  `
  db.query(sql, [categ], (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }
    return res.status(200).json(result)
  })
})


app.post("/books", (req, res) => {
  const { title, author, description, category_id, cover, rating } = req.body

  if (!title || !author || !description || !category_id || !cover || rating === undefined) {
    return res.status(400).json({ error: "Add meg az összes attribútumot!" })
  }

  const sql = `
    INSERT INTO books (title, author, description, category_id, cover, rating)
    VALUES (?, ?, ?, ?, ?, ?)
  `
  const values = [title, author, description, category_id, cover, rating]

  db.query(sql, values, (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }
    return res.status(201).json({ msg: "Sikeres hozzáadás!", insertId: result.insertId })
  })
})


app.put("/books/:id", (req, res) => {
  const { id } = req.params
  const { title, author, description, category_id, cover, rating } = req.body

  if (!title || !author || !description || !category_id || !cover || rating === undefined) {
    return res.status(400).json({ error: "Add meg az összes attribútumot!" })
  }

  const sql = `
    UPDATE books
    SET title = ?, author = ?, description = ?, category_id = ?, cover = ?, rating = ?
    WHERE id = ?
  `
  const values = [title, author, description, category_id, cover, rating, id]

  db.query(sql, values, (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "A megadott könyv nem létezik!" })
    }

    return res.status(200).json({ msg: "Sikeres módosítás!" })
  })
})


app.delete("/books/:id", (req, res) => {
  const { id } = req.params

  const sql = "DELETE FROM books WHERE id = ?"
  db.query(sql, [id], (error, result) => {
    if (error) {
      console.log(error)
      return res.status(500).json({ error: "Adatbázis hiba!" })
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "A megadott könyv nem létezik!" })
    }

    return res.status(200).json({ msg: "Sikeres törlés!" })
  })
})

app.listen(port, () => console.log(`server listening on port: ${port}`))
