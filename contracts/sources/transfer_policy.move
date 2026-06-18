/// Transfer Policy Module — 处理 Kiosk 转移策略配置
///
/// 提供创建和查询 Transfer Policy 的辅助函数。
/// 与 Sui Kiosk 标准的 transfer_policy 模块交互。
module kiosk_creator_toolkit::transfer_policy;

use sui::object::{Self, UID};
use sui::tx_context::TxContext;
use sui::transfer;

// ─── Errors ───────────────────────────────────────────────

/// 策略规则无效
const EInvalidRule: u64 = 0;

// ─── Structs ──────────────────────────────────────────────

/// 记录的 Transfer Policy 条目
public struct TransferPolicyRecord has key, store {
    id: UID,
    /// Collection 地址
    collection: address,
    /// 版税比例 (bps, 1/100 of 1%)
    royalty_bps: u64,
    /// 最低价格 (MIST)
    min_price: u64,
    /// 锁定期 (ms)
    lockup_ms: u64,
    /// 是否启用白名单
    whitelist_enabled: bool,
}

// ─── Public ───────────────────────────────────────────────

/// 创建一个 Transfer Policy 记录（供前端展示/审计）
public fun record_policy(
    collection: address,
    royalty_bps: u64,
    min_price: u64,
    lockup_ms: u64,
    whitelist_enabled: bool,
    ctx: &mut TxContext,
) {
    let record = TransferPolicyRecord {
        id: object::new(ctx),
        collection,
        royalty_bps,
        min_price,
        lockup_ms,
        whitelist_enabled,
    };
    transfer::share_object(record);
}

/// 读取记录的版税比例
public fun get_royalty_bps(record: &TransferPolicyRecord): u64 {
    record.royalty_bps
}

/// 读取最低价格
public fun get_min_price(record: &TransferPolicyRecord): u64 {
    record.min_price
}
