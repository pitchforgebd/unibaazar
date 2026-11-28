-- Product title, descriptions and every SEO field: no length limit.
ALTER TABLE `Product` MODIFY `name` TEXT NOT NULL,
    MODIFY `shortDescription` MEDIUMTEXT NOT NULL,
    MODIFY `description` MEDIUMTEXT NOT NULL;

-- Orders keep a copy of the product title.
ALTER TABLE `OrderItem` MODIFY `name` TEXT NOT NULL;

ALTER TABLE `SeoMeta` MODIFY `metaTitle` TEXT NULL,
    MODIFY `canonical` TEXT NULL,
    MODIFY `ogImage` TEXT NULL,
    MODIFY `focusKeyword` TEXT NULL;
