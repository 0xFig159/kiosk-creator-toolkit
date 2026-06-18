/// Kiosk Creator Toolkit — 创作者配置 Sui Kiosk 转售、版税和转移规则
///
/// 核心模块：管理 Creator Workspace，配置 Collection Policy，
/// 生成 Transfer Policy 配置数据供前端展示和 Walrus 存储。
module kiosk_creator_toolkit::kiosk_creator;

use sui::object::{Self, UID};
use sui::tx_context::{Self, TxContext};
use sui::transfer;
use sui::package;
use std::string::{Self, String};

// ─── Errors ───────────────────────────────────────────────

/// Collection 地址无效
const EInvalidCollection: u64 = 1;
/// 策略名称不能为空
const EEmptyPolicyName: u64 = 2;
/// 规则值不能为空
const EEmptyPolicyValue: u64 = 3;

// ─── Structs ──────────────────────────────────────────────

/// Creator Workspace — 创作者的工作空间
public struct CreatorWorkspace has key, store {
    id: UID,
    /// 工作区名称
    name: String,
    /// 描述
    description: String,
    /// 创建时间戳 (ms)
    created_at: u64,
}

/// Collection Policy Profile — 集合策略配置
public struct CollectionPolicy has key, store {
    id: UID,
    /// 所属工作区 ID
    workspace_id: ID,
    /// 集合名称
    name: String,
    /// 集合描述
    description: String,
    /// Sui Collection 地址
    collection_address: address,
    /// 启用的策略计数
    policy_count: u64,
}

/// 单个策略规则
public struct PolicyRule has copy, drop, store {
    /// 策略类型：royalty | min_price | whitelist | lockup | bundle
    rule_type: String,
    /// 显示标签
    label: String,
    /// 配置值
    value: String,
    /// 是否启用
    enabled: bool,
}

/// Policy Config — 附加到 Collection 的一组规则
public struct PolicyConfig has key, store {
    id: UID,
    collection_id: ID,
    rules: vector<PolicyRule>,
}

// ─── Creator Workspace ────────────────────────────────────

/// 创建一个新的 Creator Workspace
public fun create_workspace(
    name: vector<u8>,
    description: vector<u8>,
    ctx: &mut TxContext,
) {
    let ws = CreatorWorkspace {
        id: object::new(ctx),
        name: string::utf8(name),
        description: string::utf8(description),
        created_at: tx_context::epoch_timestamp_ms(ctx),
    };
    transfer::share_object(ws);
}

/// 获取工作区名称（只读查询）
public fun workspace_name(ws: &CreatorWorkspace): &String { &ws.name }

/// 获取工作区描述
public fun workspace_description(ws: &CreatorWorkspace): &String { &ws.description }

// ─── Collection Policy ────────────────────────────────────

/// 为工作区注册一个 Collection Profile
public fun register_collection(
    workspace_id: ID,
    name: vector<u8>,
    description: vector<u8>,
    collection_address: address,
    ctx: &mut TxContext,
) {
    let col = CollectionPolicy {
        id: object::new(ctx),
        workspace_id,
        name: string::utf8(name),
        description: string::utf8(description),
        collection_address,
        policy_count: 0,
    };
    transfer::share_object(col);
}

/// 为 Collection 配置策略规则
public fun configure_policies(
    collection_id: ID,
    rules: vector<PolicyRule>,
    ctx: &mut TxContext,
) {
    let config = PolicyConfig {
        id: object::new(ctx),
        collection_id,
        rules,
    };
    transfer::share_object(config);
}

/// 创建单条 PolicyRule
public fun new_policy_rule(
    rule_type: vector<u8>,
    label: vector<u8>,
    value: vector<u8>,
    enabled: bool,
): PolicyRule {
    assert!(string::utf8(rule_type).length() > 0, EEmptyPolicyName);
    assert!(string::utf8(value).length() > 0, EEmptyPolicyValue);
    PolicyRule {
        rule_type: string::utf8(rule_type),
        label: string::utf8(label),
        value: string::utf8(value),
        enabled,
    }
}

/// 读取 Collection 的策略规则
public fun get_policy_rules(config: &PolicyConfig): &vector<PolicyRule> {
    &config.rules
}

// ─── 辅助函数 ─────────────────────────────────────────

/// One-Time Witness for module initialization
public struct KIOSK_CREATOR has drop {}

/// 发布时调用，标记合约版本
fun init(otw: KIOSK_CREATOR, ctx: &mut TxContext) {
    package::claim_and_keep(otw, ctx);
}
