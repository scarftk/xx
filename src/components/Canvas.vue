<template>
  <div class="canvas" ref="wrap">
    <svg style="position:absolute;inset:0;pointer-events:none" :width="width" :height="height">
      <line v-for="(e,i) in edges" :key="i" :x1="getNode(e.from).cx" :y1="getNode(e.from).cy" :x2="getNode(e.to).cx" :y2="getNode(e.to).cy" stroke="#7aa2ff" stroke-width="2" />
    </svg>

    <div v-for="n in nodes" :key="n.id" class="node" :style="styleFor(n)" @mousedown.prevent>
      <div @pointerdown="startDrag($event, n)">{{n.title}}</div>
      <div style="margin-top:6px;display:flex;gap:6px">
        <el-button size="mini" @click.stop="startConnect(n)">连线</el-button>
        <el-button size="mini" type="danger" @click.stop="removeNode(n.id)">删除</el-button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props:{ nodes: Array, edges: Array },
  data(){
    return { dragging:null, offsetX:0, offsetY:0, connectingFrom:null, width:1200, height:800 }
  },
  mounted(){
    this.syncSize()
    window.addEventListener('resize', this.syncSize)
  },
  beforeUnmount(){ window.removeEventListener('resize', this.syncSize) },
  methods:{
    syncSize(){ const r = this.$refs.wrap.getBoundingClientRect(); this.width = r.width; this.height = r.height },
    styleFor(n){ return { left: n.x+'px', top: n.y+'px' } },
    getNode(id){ const node = this.nodes.find(x=>x.id===id); if(!node) return {cx:0,cy:0}; return {cx: node.x + 60, cy: node.y + 24} },
    startDrag(e, n){
      this.dragging = n
      this.offsetX = e.clientX - n.x
      this.offsetY = e.clientY - n.y
      window.addEventListener('pointermove', this.onMove)
      window.addEventListener('pointerup', this.endDrag)
    },
    onMove(e){ if(!this.dragging) return; this.dragging.x = e.clientX - this.offsetX; this.dragging.y = e.clientY - this.offsetY; this.emitUpdate() },
    endDrag(){ this.dragging = null; window.removeEventListener('pointermove', this.onMove); window.removeEventListener('pointerup', this.endDrag); this.emitUpdate() },
    emitUpdate(){ this.$emit('update', { nodes: this.nodes, edges: this.edges }) },
    startConnect(n){ if(this.connectingFrom==null) { this.connectingFrom = n.id; this.$message.info('请选择目标节点以完成连线') } else { if(this.connectingFrom===n.id) { this.connectingFrom=null; return } this.edges.push({from:this.connectingFrom, to:n.id}); this.connectingFrom = null; this.emitUpdate() } },
    removeNode(id){ const idx = this.nodes.findIndex(n=>n.id===id); if(idx>=0) this.nodes.splice(idx,1); for(let i=this.edges.length-1;i>=0;i--){ if(this.edges[i].from===id || this.edges[i].to===id) this.edges.splice(i,1) } this.emitUpdate() }
  }
}
</script>

<style scoped>
.canvas{border-radius:8px;padding:12px}
.node{width:140px}
</style>
