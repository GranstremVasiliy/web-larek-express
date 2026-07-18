import { Request, Response, NextFunction } from 'express';
import { faker } from '@faker-js/faker';
import BadRequestError from '../errors/bad-request-error';
import Product from '../models/product';

const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { total, items } = req.body as { total: number; items: string[] };

    const products = await Product.find({
      _id: { $in: items },
    });

    const productMap = new Map(
      products.map((product) => [product._id.toString(), product]),
    );

    const orderedProducts = items.map((id: string) => productMap.get(id));

    if (orderedProducts.some((item) => !item)) {
      return next(new BadRequestError('Некоторые товары не найдены'));
    }

    const hasUnavailableProducts = orderedProducts.some(
      (item) => item && item.price === null,
    );

    if (hasUnavailableProducts) {
      return next(new BadRequestError('Некоторые товары недоступны'));
    }

    const calculatedTotal = orderedProducts.reduce(
      (acc, item) => acc + (item?.price || 0),
      0,
    );

    if (calculatedTotal !== total) {
      return next(new BadRequestError('Некорректная сумма заказа'));
    }

    return res.status(200).send({
      id: faker.string.uuid(),
      total: calculatedTotal,
    });
  } catch (error) {
    return next(error);
  }
};

export default createOrder;
