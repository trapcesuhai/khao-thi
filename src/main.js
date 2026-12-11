import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import ExamApp from './ExamApp.vue';
import router from './router/exam';

const app = createApp(ExamApp);
app.use(router);
app.use(ElementPlus);
app.mount('#app');
