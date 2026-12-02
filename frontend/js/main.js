// Точка входа: создаёт приложение, подключает события и запускает.
const app = new App();
new EventBinder(app).bind();
app.start();
