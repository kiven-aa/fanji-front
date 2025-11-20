<template>
  <div class="note-list-container">
    <!-- 顶部操作栏 -->
    <div class="top-bar">
      <el-input v-model="searchKeyword" placeholder="搜索笔记..." class="search-input" @keyup.enter="fetchNoteList">
        <template #append>
          <el-button type="primary" icon="Search" @click="fetchNoteList"></el-button>
        </template>
      </el-input>
      <el-button type="primary" icon="Edit" @click="goToEditNote()">新建笔记</el-button>
      <el-dropdown>
        <el-button type="text" icon="User">
          {{ userStore.userInfo?.nickname || '个人中心' }}
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goToProfile">个人设置</el-dropdown-item>
            <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>

    <!-- 笔记列表 -->
    <el-card class="note-card" v-for="note in noteList" :key="note.id">
      <div class="note-header">
        <h3 class="note-title">{{ note.title }}</h3>
        <div class="note-actions">
          <el-button type="text" icon="Edit" @click="goToEditNote(note.id)">编辑</el-button>
          <el-button type="text" icon="Delete" @click="handleDeleteNote(note.id)" style="color: #ff4d4f;">删除</el-button>
        </div>
      </div>
      <!-- 修改这里：使用 stripHtml 方法去除 HTML 标签 -->
      <div class="note-content">{{ stripHtml(note.content).slice(0, 100) }}...</div>
      <div class="note-footer">
        <span class="note-time">{{ formatTime(note.updatedAt) }}</span>
        <span class="note-tag" v-if="note.tagIds">标签：{{ note.tagIds.split(',').length }} 个</span>
      </div>
    </el-card>

    <!-- 分页组件 -->
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[5, 10, 20]"
      :page-size="pageSize"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
    ></el-pagination>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/user';
import { getNotePage, deleteNote } from '@/api/note';
import { ElMessage } from 'element-plus';

const router = useRouter();
const userStore = useUserStore();

// 分页参数
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);
// 笔记列表数据
const noteList = ref([]);
// 搜索关键词
const searchKeyword = ref('');

// 去除 HTML 标签的方法
const stripHtml = (html) => {
  if (!html) return '';
  
  // 创建临时 div 元素
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  
  // 获取纯文本内容
  return tmp.textContent || tmp.innerText || '';
};

// 格式化时间显示
const formatTime = (timeString) => {
  if (!timeString) return '';
  
  try {
    const date = new Date(timeString);
    return date.toLocaleDateString('zh-CN') + ' ' + date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return timeString;
  }
};

// 页面加载时获取笔记列表
onMounted(() => {
  if (!userStore.userInfo) {
    userStore.fetchUserInfo();
  }
  fetchNoteList();
});

// 获取笔记列表
const fetchNoteList = async () => {
  try {
    const isDraft = 0;
    let res;
    // 查询
    res = await getNotePage(pageNum.value, pageSize.value,isDraft);
    noteList.value = res.data.records;
    total.value = res.data.total;
  } catch (error) {
    ElMessage.error('获取笔记列表失败');
    console.error(error);
  }
};

// 新建/编辑笔记
const goToEditNote = (noteId = '') => {
  router.push(`/note/edit/${noteId}`);
};

// 删除笔记
const handleDeleteNote = async (noteId) => {
  try {
    const userId = userStore.userInfo?.id;
    await deleteNote(noteId, userId);
    ElMessage.success('删除成功');
    fetchNoteList(); // 重新获取列表
  } catch (error) {
    ElMessage.error('删除失败');
    console.error(error);
  }
};

// 退出登录
const handleLogout = () => {
  userStore.logout();
  router.push('/login');
  ElMessage.success('退出登录成功');
};

// 跳转到个人设置
const goToProfile = () => {
  router.push('/profile');
};

// 分页大小改变
const handleSizeChange = (val) => {
  pageSize.value = val;
  fetchNoteList();
};

// 页码改变
const handleCurrentChange = (val) => {
  pageNum.value = val;
  fetchNoteList();
};
</script>

<style scoped>
.note-list-container {
  padding: 20px;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
  margin-right: 20px;
}

.note-card {
  margin-bottom: 15px;
  transition: box-shadow 0.3s;
}

.note-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.note-title {
  font-size: 18px;
  margin: 0;
}

.note-content {
  color: #666;
  margin-bottom: 10px;
  line-height: 1.5;
  /* 确保长文本正确换行 */
  word-wrap: break-word;
  white-space: pre-wrap;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  color: #999;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  text-align: center;
}

.handleLogout {
  cursor: pointer;
}
</style>