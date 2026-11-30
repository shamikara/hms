-- Today's Menu gets a Dessert section (between Dinner and Drinks & all day).
ALTER TYPE "MealPeriod" ADD VALUE IF NOT EXISTS 'DESSERT' BEFORE 'ALL_DAY';
