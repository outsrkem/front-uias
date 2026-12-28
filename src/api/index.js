// src/api/index.js

import ajax from "../api/ajax";

// 获取账号
export const GetAccount = (params) => ajax("/api/uias/v1/uias/user/center/account", "GET", params, null);
// 查询账号详情 /v1/uias/user/center/account/:user_id
export const AccountDetail = (paths) => ajax(`/api/uias/v1/uias/user/center/account/${paths.user_id}`, "GET", null, null);
// 创建账号
export const CreateAccount = (data) => ajax("/api/uias/v1/uias/user/center/account", "POST", null, data);
// 删除账号 /v1/uias/user/center/account
export const DeleteAccount = (data) => ajax("/api/uias/v1/uias/user/center/account", "DELETE", null, data);
// 修改账户 /v1/uias/user/center/account
export const EditAccount = (paths, data) => ajax(`/api/uias/v1/uias/user/center/account/${paths.user_id}`, "PATCH", null, data);
// 搜索用户（按账号名） GET /v1/uias/user/account/search
export const SearchAccount = (params) => ajax("/api/uias/v1/uias/user/account/search", "GET", params);

// 获取角色
export const GetRoles = (params) => ajax("/api/uias/v1/uias/roles", "GET", params, null);
// 查询角色详情 /v1/uias/roles/719c2c5d234b4076900fa56bf4e820db
export const SelectRoleInfo = (paths) => ajax(`/api/uias/v1/uias/roles/${paths.rid}`, "GET");
// 创建角色 /v1/uias/roles
export const CreateRoles = (data) => ajax("/api/uias/v1/uias/roles", "POST", null, data);
// 删除角色
export const DeleteRoles = (data) => ajax("/api/uias/v1/uias/roles", "DELETE", null, data);
// 编辑角色 /v1/uias/roles
export const EditRole = (paths, data) => ajax(`/api/uias/v1/uias/roles/${paths.role_id}`, "PATCH", null, data);

// 获取策略
export const GetPolicies = (params) => ajax("/api/uias/v1/uias/policy", "GET", params, null);
// 查询策略详情
export const SelectPolicyInfo = (paths) => ajax(`/api/uias/v1/uias/policy/${paths.pid}`, "GET");
// 删除策略
export const DeletePolicies = (data) => ajax("/api/uias/v1/uias/policy", "DELETE", null, data);

// 角色和用户绑定
export const RoleBindingUser = (data) => ajax("/api/uias/v1/uias/roles/binding/users", "POST", null, data);
// 角色和用户解绑
export const UnbindRoleAndUser = (data) => ajax("/api/uias/v1/uias/roles/binding/users", "DELETE", null, data);

// 角色和策略绑定   POET /v1/uias/roles/binding/policies
// 角色和策略解绑 DELETE /v1/uias/roles/binding/policies
export const RoleBindingPolicies = (data) => ajax("/api/uias/v1/uias/roles/binding/policies", "POST", null, data);
export const UnbindRoleAndPolicies = (data) => ajax("/api/uias/v1/uias/roles/binding/policies", "DELETE", null, data);

// 查询用户所属角色   GET /v1/uias/user/center/user/5e5ec5f23180475fa546ee6c30c045b1/roles
// 查询策略所在的角色 GET /v1/uias/user/center/policy/143803b88da447bf87d5225a2832896e/roles
// 查询角色绑定的策略 GET /v1/uias/user/center/role/7ca007cc2cb44824b22383f2fa43bb0c/policies
// 查询角色绑定的用户 GET /v1/uias/user/center/role/7ca007cc2cb44824b22383f2fa43bb0c/users
// 批量查询绑定状态  POST /v1/rbac/relations/status
export const SelectRoleFromUser = (paths, params) => ajax(`/api/uias/v1/uias/user/center/user/${paths.uid}/roles`, "GET", params);
export const SelectRolesFromPolicy = (paths, params) => ajax(`/api/uias/v1/uias/user/center/policy/${paths.policy_id}/roles`, "GET", params);
export const SelectPoliciesFromRole = (paths, params) => ajax(`/api/uias/v1/uias/user/center/role/${paths.rid}/policies`, "GET", params);
export const SelectUserFromRole = (paths, params) => ajax(`/api/uias/v1/uias/user/center/role/${paths.rid}/users`, "GET", params);
export const RbacRelationsStatus = (data) => ajax(`/api/uias/v1/rbac/relations/status`, "POST", null, data);

// 查询服务 /v1/uias/server/service
// 查询actions /v1/uias/server/actions?service_id=xxx
// 创建策略 /v1/uias/policy
// 修改策略 /v1/uias/policy/:policy_id
export const SelectService = () => ajax(`/api/uias/v1/uias/server/service`, "GET");
export const SelectActions = (params) => ajax("/api/uias/v1/uias/server/actions", "GET", params);
export const CreatePolicy = (data) => ajax("/api/uias/v1/uias/policy", "POST", null, data);
export const EditPolicy = (paths, data) => ajax(`/api/uias/v1/uias/policy/${paths.policyId}`, "PATCH", null, data);

// 查看系统配置  GET /v1/uias/system/options
// 更新系统配置 POST /v1/uias/system/options
export const SelectRules = () => ajax(`/api/uias/v1/uias/system/rules`, "GET");
export const UpdateRules = (data) => ajax("/api/uias/v1/uias/system/rules", "PATCH", null, data);

// 凭据管理
// 查询凭据    GET /v1/uias/user/center/:user_id/credential
// 创建凭据   POST /v1/uias/user/center/:user_id/credential
// 删除凭据 DELETE /v1/uias/user/center/:user_id/credential/:credential_id
// 修改凭据  PATCH /v1/uias/user/center/:user_id/credential/:credential_id
export const GetCredential = (paths) => ajax(`/api/uias/v1/uias/user/center/${paths.uid}/credential`, "GET", null);
export const CreateCredential = (paths, data) => ajax(`/api/uias/v1/uias/user/center/${paths.uid}/credential`, "POST", null, data);
export const DeleteCredential = (paths, data) => ajax(`/api/uias/v1/uias/user/center/${paths.uid}/credential/${paths.cid}`, "DELETE", null, data);
export const EditCredential = (paths, data) => ajax(`/api/uias/v1/uias/user/center/${paths.uid}/credential/${paths.cid}`, "PATCH", null, data);

// 标签管理
// 查询标签    GET /v1/uias/user/:userId/annotation
// 删除标签 DELETE /v1/uias/user/:userId/annotation
// 添加标签   POST /v1/uias/user/:userId/annotation
export const GetAnnotation = (paths) => ajax(`/api/uias/v1/uias/user/${paths.uid}/annotation`, "GET", null);
export const DelAnnotation = (paths, data) => ajax(`/api/uias/v1/uias/user/${paths.uid}/annotation`, "DELETE", null, data);
export const AddAnnotation = (paths, data) => ajax(`/api/uias/v1/uias/user/${paths.uid}/annotation`, "POST", null, data);
