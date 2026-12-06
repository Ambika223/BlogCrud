require('dotenv').config()
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
// console.log(mongoose)
// console.log(mongoose.connect)

const app = express()
app.use(cors())
app.use(express.json())

const blogscehma = new mongoose.Schema({
    title: {
        type: String,
        trim: true,
        required: [true, 'Blog Title is Required'],
        minlength: 5
    },
    content: {
        type: String,
        required: [true, 'Blog Content is Required'],
        trim: true
    },
    author: {
        type: String,
        required: [true, 'Blog author is required']
    },
    category: {
        type: String,
        required: [true, 'Blog Category is required']
    }
},
    {
        timestamps: true
    })


const Blog = mongoose.model('blogs', blogscehma);


//CREATE
app.post('/api/blogs', async (req, res) => {
    try {
        let reqBody = req.body;
        let blog = await Blog.create(reqBody);
        res.status(201).json({
            message: `New Blog Created Successfully`,
            data: blog
        })
    }
    catch (error) {
        if (error.name === 'ValidationError') {
            let errMsg = Object.values(error.errors);
            return res.status(400).json({
                message: 'Validation Error',
                errors: errMsg.map(b => b.message)
            })
        }
        res.status(500).json({
            message: 'Server Side Error While creating Blog'
        })
    }
})


//GET
app.get('/api/blogs', async (req, res) => {
    try {
        const blogs = await Blog.find();
        res.status(200).json({
            message: `Blog Data find Successfully`,
            data: blogs,
            count: blogs.length
        })
    }
    catch (err) {
        res.status(500).json({
            message: `Failed While Fetching Data`
        })
    }
})

//GET Single
app.get('/api/blogs/:id', async (req, res) => {
    try {
        let { id } = req.params;
        const blog = await Blog.findById(id)
        if (!blog) {
            return res.status(404).json({
                message: `Blog with id ${id} is not found`
            })
        }
        res.status(200).json({
            message: 'Blog Found Successfully',
            data: blog
        })
    }
    catch (error) {
        res.status(500).json({
            message: `Failed While Fetching Single Data`
        })
    }
})

//UPDATE
app.patch('/api/blogs/:id', async (req, res) => {
    try {
        let { id } = req.params;
        let { body } = req;
        let blog = await Blog.findByIdAndUpdate(id, body,
            {
                new: true,
                runValidators: true,
                strict: true
            }
        )
        if (!blog) {
            return res.status(400).json({
                message: `Blog with id ${id} is Not Found`
            })
        }
        res.status(200).json({
            message: `Blog Data Updated Successfully`,
            data: blog
        })
    }
    catch (err) {
        if (err.name === "castError") {
            return res.status(400).json({
                message: `Invalid Blog id Format`
            })
        }
        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: 'Validation Failed',
                errors: Object.values(err.errors).map(e => e.message)
            })
        }
        res.status(500).json({
            message: `Server Side Error`
        })
    }
})



//DELETE
app.delete('/api/blogs/:id', async (req, res) => {
    try {
        let id = req.params.id;
        let blog = await Blog.findByIdAndDelete(id)
        if (!blog) {
            return res.status(404).json({
                message: 'Blog is Not Found'
            })
        }

        res.status(200).json({
            message: `Blog with id ${id} is removed Successfully`,
            data: blog
        })
    }
    catch (err) {
        if (err.name === "castError") {
            return res.status(400).json({
                message: `Invalid Blog id Format`
            })
        }
        res.status(500).json({
            message: `Server Side Error`
        })
    }
})

const PORT = 3000;
async function startServer() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGO_DB URI is Not found')
        }
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('MongoDB is connected Successfully')

        app.listen(PORT, () => {
            console.log(`Appliction is running on port  ${PORT}`)
        })
    }
    catch (err) {
        res.status(500).json({
            message: `Server Side Error`

        })
        process.exit(1)
    }
}





startServer()