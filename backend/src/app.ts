import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import * as dotenv from 'dotenv';
import { errors } from 'celebrate';
import productRouter from './routes/product';
import orderRoute from './routes/order';
import NotFoundError from './errors/not-found-error';
import errorHandler from './middlewares/error-handler';
import { requestLogger, errorLogger } from './middlewares/logger';

dotenv.config();

const { PORT = 3000, DB_ADDRESS } = process.env;

const app = express();
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use(express.static(path.join(process.cwd(), 'public')));
app.use('/product', productRouter);
app.use('/order', orderRoute);

app.use(errors());
app.use((_req, _res, next) => {
  next(new NotFoundError('Маршрут не найден'));
});
app.use(errorLogger);
app.use(errorHandler);

mongoose.connect(DB_ADDRESS!)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Error connecting to MongoDB:', error);
  });
