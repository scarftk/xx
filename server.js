const express = require('express')
const cors = require('cors')
const axios = require('axios')

const app = express()
app.use(cors())
app.use(express.json())

const OPENAI_KEY = process.env.OPENAI_API_KEY || ''

app.post('/api/generate', async (req, res) => {
  const { topic } = req.body || {}
  if (!topic) return res.status(400).json({ error: 'missing topic' })

  if (!OPENAI_KEY) {
    // fallback: return a mocked mindmap
    const demo = {
      nodes: [
        { id: '1', title: topic, x: 300, y: 80 },
        { id: '2', title: '要点一', x: 100, y: 200 },
        { id: '3', title: '要点二', x: 300, y: 320 },
        { id: '4', title: '要点三', x: 500, y: 200 }
      ],
      edges: [
        { from: '1', to: '2' },
        { from: '1', to: '3' },
        { from: '1', to: '4' }
      ]
    }
    return res.json(demo)
  }

  try {
    const prompt = `为主题 "${topic}" 生成一个简单的思维导图 JSON，返回 nodes(含id,title) 和 edges(from,to)。示例输出格式：{nodes:[{id,title}],edges:[{from,to}]}`
    const resp = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800
    }, {
      headers: {
        'Authorization': `Bearer ${OPENAI_KEY}`,
        'Content-Type': 'application/json'
      }
    })

    const text = resp.data.choices?.[0]?.message?.content || ''
    // Try to extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return res.json({ nodes: [], edges: [] })
    const data = JSON.parse(jsonMatch[0])
    return res.json(data)
  } catch (err) {
    console.error(err?.response?.data || err.message)
    res.status(500).json({ error: 'AI 生成失败' })
  }
})

const port = process.env.PORT || 3000
app.listen(port, () => console.log(`AI proxy server running on http://localhost:${port}`))
