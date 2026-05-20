<?php
// include/db_helpers.php - small convenience wrappers using $pdo from include/db.php
require_once __DIR__ . '/db.php';

/**
 * @param string $sql
 * @param array $params
 * @return array
 */
function fetch_all($sql, $params = []) {
    global $pdo;
    $stmt = $pdo->prepare($sql);
    $stmt->execute(array_values($params));
    return $stmt->fetchAll();
}


function fetch_one($sql, $params = []) {
    global $pdo;
    $stmt = $pdo->prepare($sql);
    $stmt->execute(array_values($params));
    return $stmt->fetch();
}


function execute_stmt($sql, $params = []) {
    global $pdo;
    $stmt = $pdo->prepare($sql);
    $stmt->execute(array_values($params));
    if (preg_match('/^\s*INSERT/i', $sql)) {
        return $pdo->lastInsertId();
    }
    return $stmt->rowCount();
}
