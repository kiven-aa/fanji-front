import request from '@/utils/request';

// 新增/修改笔记
export function saveNote(note) {
  return request({
    url: '/note/save',
    method: 'post',
    data: note
  });
}

// 分页查询笔记
export function getNotePage(pageNum, pageSize, isDraft) {
  return request({
    url: '/note/page',
    method: 'get',
    params: { pageNum, pageSize, isDraft }
  });
}

// 删除笔记
export function deleteNote(noteId) {
  return request({
    url: `/note/delete/${noteId}`,
    method: 'get'
  });
}

// 查看笔记详情
export function getNoteDetail(noteId) {
  return request({
    url: `/note/${noteId}`,
    method: 'get'
  });
}