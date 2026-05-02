<template>
  <div :class="['app', dark? 'dark':'']">
    <div class="toolbar">
      <el-input v-model="title" placeholder="输入主题生成脑图" style="width:280px"></el-input>
      <el-button type="primary" @click="aiGenerate">一键 AI 生成</el-button>
      <el-button @click="addNode">新增节点</el-button>
      <el-button @click="exportPNG">导出 PNG</el-button>
      <el-button @click="exportPDF">导出 PDF</el-button>
      <el-button @click="exportMD">导出 MD</el-button>
      <el-button @click="saveJSON">导出 JSON</el-button>
      <el-button @click="loadJSON">导入 JSON</el-button>
      <el-button @click="undo">撤销</el-button>
      <el-button @click="redo">重做</el-button>
      <div class="controls">
        <el-switch v-model="dark" active-text="深色"></el-switch>
        <el-button @click="toggleFullscreen">全屏</el-button>
      </div>
    </div>

    <div class="canvas-wrap">
      <Canvas ref="canvasRef" :nodes="nodes" :edges="edges" @update="onUpdate"/>
    </div>
  </div>
</template>

<script>
import Canvas from './components/Canvas.vue'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import { saveAs } from 'file-saver'
import axios from 'axios'

export default {
  components: { Canvas },
  data(){
    return {
      nodes: [],
      edges: [],
      title: '',
      dark: false,
      history: [],
      future: []
    }
  },
  mounted(){
    const saved = localStorage.getItem('mind-data')
    if(saved){
      const s = JSON.parse(saved)
      this.nodes = s.nodes || []
      this.edges = s.edges || []
    } else {
      this.nodes = [{id:'1', title:'示例主题', x:300, y:80}]
    }
    this.pushHistory()
  },
  methods:{
    pushHistory(){
      this.history.push(JSON.stringify({nodes:this.nodes,edges:this.edges}))
      if(this.history.length>100) this.history.shift()
      this.future = []
    },
    undo(){
      if(this.history.length<=1) return
      const cur = this.history.pop()
      this.future.push(cur)
      const prev = this.history[this.history.length-1]
      const s = JSON.parse(prev)
      this.nodes = s.nodes; this.edges = s.edges
    },
    redo(){
      if(!this.future.length) return
      const s = this.future.pop()
      this.history.push(s)
      const p = JSON.parse(s)
      this.nodes = p.nodes; this.edges = p.edges
    },
    addNode(){
      const id = Date.now().toString()
      this.nodes.push({id, title:'新节点', x:150, y:150})
      this.pushHistory()
    },
    onUpdate({nodes, edges}){
      this.nodes = nodes; this.edges = edges
      localStorage.setItem('mind-data', JSON.stringify({nodes,edges}))
    },
    async aiGenerate(){
      if(!this.title) { this.$message.warning('请输入主题'); return }
      try{
        const resp = await axios.post('http://localhost:3000/api/generate',{topic:this.title})
        this.nodes = resp.data.nodes || []
        this.edges = resp.data.edges || []
        this.pushHistory()
      }catch(e){
        this.$message.error('AI 生成失败，请检查 server 或使用 mock')
      }
    },
    async exportPNG(){
      const el = this.$refs.canvasRef.$el
      const canvas = await html2canvas(el, {backgroundColor: null})
      canvas.toBlob((blob)=>{ saveAs(blob, 'mindmap.png') })
    },
    async exportPDF(){
      const el = this.$refs.canvasRef.$el
      const canvas = await html2canvas(el, {backgroundColor: '#fff'})
      const img = canvas.toDataURL('image/png')
      const pdf = new jsPDF({orientation: 'landscape'})
      const w = pdf.internal.pageSize.getWidth()
      const h = pdf.internal.pageSize.getHeight()
      pdf.addImage(img, 'PNG', 0, 0, w, h)
      pdf.save('mindmap.pdf')
    },
    exportMD(){
      let md = `# ${this.title || '思维导图导出'}\n\n`
      for(const n of this.nodes){ md += `- ${n.title} (id:${n.id})\n` }
      const blob = new Blob([md], {type:'text/markdown;charset=utf-8'})
      saveAs(blob, 'mindmap.md')
    },
    saveJSON(){
      const blob = new Blob([JSON.stringify({nodes:this.nodes,edges:this.edges}, null, 2)], {type:'application/json'})
      saveAs(blob, 'mindmap.json')
    },
    loadJSON(){
      const input = document.createElement('input')
      input.type='file'; input.accept='.json'
      input.onchange = (e)=>{
        const f = e.target.files[0]
        const reader = new FileReader()
        reader.onload = (ev)=>{
          const data = JSON.parse(ev.target.result)
          this.nodes = data.nodes || []; this.edges = data.edges || []
          this.pushHistory()
        }
        reader.readAsText(f)
      }
      input.click()
    },
    toggleFullscreen(){
      const el = document.documentElement
      if(!document.fullscreenElement) el.requestFullscreen()
      else document.exitFullscreen()
    }
  },
  watch:{
    nodes(){ this.pushHistory() },
    edges(){ this.pushHistory() }
  }
}
</script>

<style scoped>
.canvas-wrap{padding:12px}
</style>
