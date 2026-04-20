-- 1. Chuyển tất cả tên role hiện có thành chữ thường
UPDATE roles SET name = LOWER(name);

-- 2. Tìm và gộp các bản ghi trùng lặp
-- Chúng ta dùng một Common Table Expression để xác định bản ghi chính (ID nhỏ nhất cho mỗi tên)
WITH role_groups AS (
    SELECT id, name,
           ROW_NUMBER() OVER (PARTITION BY name ORDER BY id ASC) as rn,
           FIRST_VALUE(id) OVER (PARTITION BY name ORDER BY id ASC) as primary_id
    FROM roles
)
-- 3. Cập nhật tất cả users trỏ về role_id chính
UPDATE users 
SET "roleId" = rg.primary_id
FROM role_groups rg
WHERE users."roleId" = rg.id AND rg.rn > 1;

-- 4. Xóa các bản ghi role trùng lặp (không phải là bản ghi chính)
DELETE FROM roles 
WHERE id IN (
    SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY name ORDER BY id ASC) as rn
        FROM roles
    ) t WHERE t.rn > 1
);
