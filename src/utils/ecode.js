// src/utils/ecode.js

/**
 * Ecode 错误码与提示信息映射
 *
 * 可根据实际接口返回调整文案；
 * 未匹配到错误码时，优先使用接口返回的 message。
 */
export const ECODE_MESSAGE_MAP = {
    // HTTP 200
    "UIAS.0000": "操作成功",

    // HTTP 400：请求参数、请求体及业务校验错误
    "UIAS.0101": "请求结果错误",
    "UIAS.0102": "请求参数校验失败",
    "UIAS.0103": "请求体格式或内容错误",
    "UIAS.0104": "请求校验异常",
    "UIAS.0139": "无效操作",
    "UIAS.0182": "没有访问该资源的权限",

    // HTTP 401：身份认证失败
    "UIAS.0168": "请求认证失败",

    // HTTP 403：认证成功，但无权限或操作不被允许
    "UIAS.0175": "Token 无效或错误",
    "UIAS.0176": "请求未授权",
    "UIAS.0177": "Action 不存在",
    "UIAS.0178": "策略未授权此操作",
    "UIAS.0179": "管理员接口不允许操作自己",
    "UIAS.0180": "被操作的目标用户不存在",
    "UIAS.0181": "目标用户为 System 账号，禁止操作",
    "UIAS.0183": "配额已达到上限",
    "UIAS.0184": "目标用户未启用，禁止操作",

    // HTTP 409：资源冲突或重复提交
    "UIAS.0197": "保存资源时发生冲突",
    "UIAS.0198": "删除资源时发生冲突",
    "UIAS.0199": "重复提交数据",

    // HTTP 429：请求过于频繁或账号锁定
    "UIAS.0204": "登录错误次数超过限制，账号已锁定",

    // HTTP 500：服务端异常
    "UIAS.0504": "系统错误",
    "UIAS.0505": "数据库错误",
    "UIAS.0506": "数据库数据异常",
};

/**
 * 根据接口元信息解析错误提示。
 *
 * @param {Object} meta 接口返回的元信息
 * @param {string} [meta.ecode] 错误码
 * @param {string} [meta.message] 接口返回的错误信息
 * @returns {string} 可展示的错误提示
 */
export function resolveEcodeMessage(meta) {
    if (!meta) return "请求失败";
    return ECODE_MESSAGE_MAP[meta.ecode] || meta.message || "请求失败";
}
