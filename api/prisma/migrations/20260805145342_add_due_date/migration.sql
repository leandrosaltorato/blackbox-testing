/*
  Warnings:

  - Added the required column `dueDate` to the `Loan` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `loan` ADD COLUMN `dueDate` DATETIME(3) NOT NULL;
