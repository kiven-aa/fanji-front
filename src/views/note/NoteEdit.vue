<template>
  <div class="note-edit">
    <el-input v-model="note.title" placeholder="请输入笔记标题" style="font-size: 20px; margin-bottom: 20px;" />
    
    <!-- 工具栏 -->
    <Toolbar 
      :editor="editorRef" 
      :defaultConfig="toolbarConfig" 
      style="border-bottom: 1px solid #e5e7eb;"
      v-if="editorReady"
    />
    
    <!-- 编辑器 -->
    <Editor 
      v-model="note.content" 
      :defaultConfig="editorConfig" 
      @onCreated="handleCreated"
      @onChange="handleChange"
      @onDestroyed="handleDestroyed"
      style="min-height: 800px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 4px 4px;" 
      v-if="editorReady"
    />
    
    <div style="margin-top: 20px; text-align: right;">
      <el-button @click="saveDraft()">保存草稿</el-button>
      <el-button type="primary" @click="save()">保存为正式笔记</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, shallowRef, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { saveNote, getNoteDetail } from '@/api/note';
import { ElMessage } from 'element-plus';
import { Editor, Toolbar } from '@wangeditor/editor-for-vue';
import '@wangeditor/editor/dist/css/style.css';

const router = useRouter();
const route = useRoute();
const noteId = route.params.id;
const note = ref({ 
  title: '', 
  content: '', 
  isDraft: 0 
});

// 编辑器实例
const editorRef = shallowRef(null);
// 编辑器就绪状态
const editorReady = ref(false);

// 工具栏配置
const toolbarConfig = {
  toolbarKeys: [
    'bold', 
    'italic', 
    'underline', 
    'through',
    '|',
    'headerSelect',
    'fontFamily',
    'fontSize',
    '|',
    'blockquote',
    'codeBlock',
    '|',
    'undo',
    'redo'
  ]
};

// 编辑器配置
const editorConfig = {
  placeholder: '请输入笔记内容...',
  scroll: true,
  readOnly: false,
  autoFocus: false, // 避免自动聚焦导致的冲突
  MENU_CONF: {}
};

// 编辑器创建回调
const handleCreated = (editor) => {
  console.log('编辑器创建成功');
  editorRef.value = editor;
  
  // 延迟设置内容，确保编辑器完全初始化
  setTimeout(() => {
    if (note.value.content) {
      try {
        // 使用 try-catch 避免内容设置错误
        editor.setHtml(note.value.content);
      } catch (error) {
        console.error('设置编辑器内容失败:', error);
        // 如果内容有问题，设置为空
        editor.setHtml('');
      }
    }
  }, 100);
};

// 编辑器变化回调
const handleChange = (editor) => {
  // 内容变化时更新数据
  note.value.content = editor.getHtml();
};

// 编辑器销毁回调
const handleDestroyed = () => {
  console.log('编辑器已销毁');
};

// 加载笔记详情
const loadNoteDetail = async () => {
  if (noteId) {
    try {
      const res = await getNoteDetail(noteId);
      if (res.code === 200) {
        note.value = res.data;
        
        // 确保内容格式正确
        if (note.value.content && typeof note.value.content !== 'string') {
          note.value.content = String(note.value.content);
        }
        
        // 如果编辑器已经创建，设置内容
        if (editorRef.value) {
          try {
            editorRef.value.setHtml(note.value.content || '');
          } catch (error) {
            console.error('设置内容失败:', error);
            editorRef.value.setHtml('');
          }
        }
      }
    } catch (error) {
      console.error('加载笔记详情失败:', error);
      ElMessage.error('加载笔记失败');
    }
  }
};

// 初始化编辑器
const initEditor = async () => {
  await nextTick();
  editorReady.value = true;
};

onMounted(async () => {
  // 先初始化编辑器
  await initEditor();
  // 然后加载数据
  await loadNoteDetail();
});

// 组件销毁时，及时销毁编辑器
onUnmounted(() => {
  if (editorRef.value) {
    try {
      editorRef.value.destroy();
      editorRef.value = null;
    } catch (error) {
      console.error('销毁编辑器失败:', error);
    }
  }
  editorReady.value = false;
});

// 保存草稿
const saveDraft = async () => {
  note.value.isDraft = 1;
  await submitNote();
};

// 保存为正式笔记
const save = async () => {
  note.value.isDraft = 0;
  await submitNote();
};

// 提交笔记
const submitNote = async () => {
  if (!note.value.title) {
    ElMessage.warning('请输入笔记标题');
    return;
  }
  
  try {
    // 获取编辑器内容
    if (editorRef.value) {
      note.value.content = editorRef.value.getHtml();
    }
    
    // 确保内容为字符串
    if (note.value.content && typeof note.value.content !== 'string') {
      note.value.content = String(note.value.content);
    }
    
    const res = await saveNote(note.value);
    if (res.code === 200) {
      ElMessage.success(note.value.isDraft ? '草稿保存成功' : '笔记保存成功');
      router.push('/note');
    } else {
      ElMessage.error(res.msg || '保存失败');
    }
  } catch (error) {
    console.error('保存笔记失败:', error);
    ElMessage.error('保存失败');
  }
};
</script>

<style scoped>
.note-edit {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}
</style>