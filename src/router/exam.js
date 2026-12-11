import { createRouter, createWebHistory } from 'vue-router';
import ExamHome from '../page/jp-exam/ExamHome.vue';

const router = createRouter({
  history: createWebHistory('/kaizen/kaizen-vue'),
  routes: [
    { path: '/', name: 'ExamHome', component: ExamHome },
    {
      path: '/jp-exam-join/:code',
      name: 'JpExamJoin',
      component: () => import('../page/jp-exam/JpExamJoin.vue'),
    },
    {
      path: '/jp-exam-room/:token',
      name: 'JpExamRoom',
      component: () => import('../page/jp-exam/JpExamTake.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

export default router;
