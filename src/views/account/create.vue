<template>
    <div class="settings-container">
        <el-card class="box-card">
            <template #header>
                <div class="card-header">
                    <div class="header-title">{{ isResult ? "创建结果" : "创建用户" }}</div>
                </div>
            </template>
            <!-- Create form state -->
            <div v-if="!isResult" v-loading="pageLoading">
                <div class="outer-div">
                    <div class="row-container">
                        <div class="text-container">
                            <div class="text-top"><el-text>用户信息</el-text></div>
                        </div>
                        <div style="width: 100%">
                            <el-form :model="accountData" ref="account-form">
                                <el-table :data="accountData" class="user-table">
                                    <el-table-column label="账号名称" min-width="120">
                                        <template #default="scope">
                                            <el-form-item :prop="`${scope.$index}.account`" :rules="fromRules.account">
                                                <el-input
                                                    v-model="accountData[scope.$index].account"
                                                    autocomplete="off"
                                                    :placeholder="placeholder.account"></el-input>
                                            </el-form-item>
                                        </template>
                                    </el-table-column>
                                    <el-table-column label="用户名" min-width="120">
                                        <template #default="scope">
                                            <el-form-item :prop="`${scope.$index}.username`" :rules="fromRules.username">
                                                <el-input
                                                    v-model="accountData[scope.$index].username"
                                                    autocomplete="off"
                                                    :placeholder="placeholder.username"></el-input>
                                            </el-form-item>
                                        </template>
                                    </el-table-column>
                                    <el-table-column label="邮件地址" min-width="160">
                                        <template #default="scope">
                                            <el-form-item :prop="`${scope.$index}.email`" :rules="fromRules.email">
                                                <el-input
                                                    v-model="accountData[scope.$index].email"
                                                    autocomplete="off"
                                                    :placeholder="placeholder.email"></el-input>
                                            </el-form-item>
                                        </template>
                                    </el-table-column>
                                    <el-table-column label="手机号" min-width="120">
                                        <template #default="scope">
                                            <el-form-item :prop="`${scope.$index}.mobile`" :rules="fromRules.mobile">
                                                <el-input
                                                    v-model="accountData[scope.$index].mobile"
                                                    autocomplete="off"
                                                    :placeholder="placeholder.mobile"></el-input>
                                            </el-form-item>
                                        </template>
                                    </el-table-column>
                                    <el-table-column label="描述" min-width="160">
                                        <template #default="scope">
                                            <el-form-item :prop="`${scope.$index}.description`" :rules="fromRules.describes">
                                                <el-input
                                                    v-model="accountData[scope.$index].description"
                                                    autocomplete="off"
                                                    :placeholder="placeholder.describes"></el-input>
                                            </el-form-item>
                                        </template>
                                    </el-table-column>
                                    <el-table-column label="操作" width="72" fixed="right" align="center">
                                        <template #default="scope">
                                            <el-button
                                                class="delete-btn"
                                                style="margin-bottom: 16px"
                                                @click="handleDeleteRow(accountData[scope.$index])"
                                                link
                                                type="primary"
                                                :disabled="delButton"
                                                >删除</el-button
                                            >
                                        </template>
                                    </el-table-column>
                                </el-table>
                            </el-form>
                            <div style="margin-top: 8px">
                                <el-space style="margin-left: 8px">
                                    <el-button @click="handAddRow()" link :disabled="addButton" class="add-user-btn">
                                        <el-icon> <CirclePlus /> </el-icon>
                                        <span style="margin-left: 5px">添加用户</span>
                                    </el-button>
                                    <el-text style="color: #808080; margin-left: 10px">您本次还可以创建{{ residueUser }}个用户。</el-text>
                                </el-space>
                            </div>
                        </div>
                    </div>
                    <div class="row-container row-space">
                        <div class="text-container">
                            <div class="text-top"><el-text>登录密码</el-text></div>
                        </div>
                        <div>
                            <el-form :model="basicinfo" ref="password-form">
                                <el-form-item prop="password" style="width: 480px" :inline="true" :rules="fromRules.password">
                                    <el-input v-model="basicinfo.password" type="password" autocomplete="off" placeholder="请输入密码" />
                                </el-form-item>
                                <el-checkbox v-model="basicinfo.pwd_reset" label="首次登录时重置密码" />
                            </el-form>
                        </div>
                    </div>
                    <div class="row-container row-space">
                        <div class="text-container">
                            <div class="text-top"><el-text>选择角色</el-text></div>
                        </div>
                        <div>
                            <el-form :model="basicinfo" ref="roles-form" :rules="fromRules">
                                <el-form-item prop="roles" style="width: 960px" :inline="true">
                                    <el-select
                                        v-model="ChoosingRole"
                                        multiple
                                        collapse-tags
                                        collapse-tags-tooltip
                                        :max-collapse-tags="10"
                                        placeholder="请选择角色，最多可选10个">
                                        <el-option v-for="item in roles" :key="item.value" :label="item.name" :value="item.id" />
                                    </el-select>
                                </el-form-item>
                            </el-form>
                        </div>
                    </div>
                </div>
                <div class="end-container">
                    <el-space>
                        <el-button style="width: 120px" type="" @click="onCance()">取消</el-button>
                        <el-button style="width: 120px" type="primary" @click="onCreateUser()" :loading="createLoading">创建</el-button>
                    </el-space>
                </div>
            </div>

            <div v-else v-loading="pageLoading">
                <el-result :icon="resultInfo.icon" :title="resultInfo.title" :sub-title="resultInfo.subTitle">
                    <template #extra>
                        <el-button style="width: 120px" type="primary" @click="onConfirmResult()">确认</el-button>
                    </template>
                </el-result>

                <el-table :data="createdUsers" border stripe>
                    <el-table-column type="index" label="#" width="60" align="center" />
                    <el-table-column prop="account" label="账号名称" min-width="120" />
                    <el-table-column prop="username" label="用户名" min-width="120" />
                    <el-table-column prop="email" label="邮件地址" min-width="160" />
                    <el-table-column prop="mobile" label="手机号" min-width="120" />
                    <el-table-column label="角色绑定" min-width="200">
                        <template #default="scope">
                            <template v-if="scope.row.roles && scope.row.roles.length">
                                <el-tag
                                    v-for="rid in scope.row.roles.slice(0, 2)"
                                    :key="rid"
                                    size="small"
                                    style="margin-right: 4px"
                                    :type="scope.row.bindSuccess ? 'success' : 'danger'">
                                    {{ roleNameMap[rid] || rid }}
                                </el-tag>
                                <el-tooltip
                                    v-if="scope.row.roles.length > 2"
                                    placement="top"
                                    :content="scope.row.roles.map((rid) => roleNameMap[rid] || rid).join('、')">
                                    <el-tag size="small" type="info" style="cursor: pointer"> +{{ scope.row.roles.length - 2 }} </el-tag>
                                </el-tooltip>
                            </template>
                            <span v-else>-</span>
                        </template>
                    </el-table-column>
                    <el-table-column label="绑定状态" width="110" align="center">
                        <template #default="scope">
                            <el-tag v-if="!scope.row.roles || !scope.row.roles.length" type="info">未绑定</el-tag>
                            <el-tag v-else :type="scope.row.bindSuccess ? 'success' : 'danger'">
                                {{ scope.row.bindSuccess ? "成功" : "失败" }}
                            </el-tag>
                        </template>
                    </el-table-column>
                </el-table>
            </div>
        </el-card>
    </div>
</template>

<script>
import { CirclePlus } from "@element-plus/icons-vue";
import { withDelay } from "../../utils/common.js";
import { GetRoles, CreateAccount, RoleBindingUser } from "../../api/index.js";
import { msg } from "../../utils/message.ts";

export default {
    name: "CreateUser",
    components: { CirclePlus },
    data() {
        return {
            accountData: [],
            maxRow: 10,
            addButton: false,
            delButton: false,
            createLoading: false,
            pageLoading: false,
            submitFlag: 1,

            // Result display state
            isResult: false,
            createdUsers: [], // For table display
            resultInfo: {
                icon: "success",
                title: "创建用户成功",
                subTitle: "",
            },

            placeholder: {
                account: "账号",
                username: "用户名",
                mobile: "电话号码(选填)",
                email: "邮箱地址(选填)",
                describes: "描述(选填)",
            },
            fromRules: {
                account: [
                    { required: true, message: "请输入账号名", trigger: "blur" },
                    { pattern: /^[a-zA-Z][a-zA-Z0-9-_.]{1,31}$/, message: "字母、数字或-_.且只能字母开头，2到31位。" },
                ],
                username: [
                    { required: true, message: "请输入用户名", trigger: "blur" },
                    { pattern: /[\u4e00-\u9fa5a-zA-Z ]{2,32}$/, message: "只能由中文、英文，空格组成，2到31位。" },
                ],
                email: [{ type: "email", message: "请输入正确的电子邮件地址", trigger: ["blur", "change"] }],
                mobile: [{ pattern: /^1[3-9][0-9]{9}$/, message: "请输入正确的手机号格式", trigger: ["blur", "change"] }],
                describes: [{ pattern: /^[^!@#$%^&*<>\\]+$/, message: "不能有 !@#$%^&*<>\\", trigger: "blur" }],
                password: [
                    { required: true, message: "请输入密码", trigger: "blur" },
                    { type: "string", min: 6, message: "不少于6个字符" },
                ],
                roles: [{ type: "array", message: "不能超过10个角色", trigger: "change" }],
            },
            roles: [],
            ChoosingRole: [],
            basicinfo: {
                user: [],
                password: "",
                type: "person",
                pwd_reset: false,
            },
        };
    },
    computed: {
        residueUser() {
            return this.maxRow - this.accountData.length;
        },
        // Role id -> name mapping, convenient for displaying role names in the result table
        roleNameMap() {
            const map = {};
            this.roles.forEach((r) => {
                map[r.id] = r.name;
            });
            return map;
        },
    },
    methods: {
        switchButtonState() {
            this.addButton = this.accountData.length >= this.maxRow;
            this.delButton = this.accountData.length <= 1;
        },

        onSwitchStatus(val) {
            this.createLoading = val;
            this.pageLoading = val;
        },

        handAddRow() {
            this.accountData.push({ key: this.accountData.length });
            this.switchButtonState();
        },

        handleDeleteRow(row) {
            const index = this.accountData.findIndex((item) => item.key === row.key);
            if (index !== -1) {
                this.accountData.splice(index, 1);
                this.switchButtonState();
            }
        },

        async validateAccountForm() {
            return this.$refs["account-form"]?.validate() || false;
        },

        async validatePasswordForm() {
            return this.$refs["password-form"]?.validate() || false;
        },

        async onCreateUser() {
            if (this.submitFlag === 0) return;
            this.submitFlag = 0;

            const accountValid = await this.validateAccountForm();
            if (!accountValid) {
                this.submitFlag = 1;
                return;
            }

            const passwordValid = await this.validatePasswordForm();
            if (!passwordValid) {
                this.submitFlag = 1;
                return;
            }

            if (this.ChoosingRole.length > 10) {
                this.submitFlag = 1;
                msg.warning({ message: "角色选择不能超过10个" });
                return;
            }

            this.onSwitchStatus(true);

            const users = this.accountData.filter((item) => item.account).map((item) => ({ ...item, key: undefined }));

            if (!users.length) {
                this.submitFlag = 1;
                this.onSwitchStatus(false);
                return;
            }

            const req_body = {
                basicinfo: { ...this.basicinfo, user: users },
            };
            this.loadCreateAccount(req_body, users);
        },

        async loadGetRoles() {
            try {
                const res = await withDelay(() => GetRoles({ page_size: 100 }));
                this.roles = res.payload.items;
            } catch (err) {
                const m = err.status === 403 ? "没有权限获取角色" : "获取角色失败";
                msg.warning({ message: m });
            }
        },

        /**
         * Create users
         * @param {Object} data      Request body
         * @param {Array}  formUsers Users submitted from the form (used to fill in missing fields in the result table)
         */
        async loadCreateAccount(data, formUsers) {
            try {
                const res = await withDelay(() => CreateAccount(data));
                const serverUsers = res.payload.users || [];
                const uids = serverUsers.map((item) => item.id);

                // First, organize the successfully created users into result table data
                const rows = serverUsers.map((u, idx) => {
                    const form = formUsers[idx] || {};
                    return {
                        id: u.id,
                        account: u.account ?? form.account,
                        username: u.username ?? form.username,
                        email: u.email ?? form.email ?? "",
                        mobile: u.mobile ?? form.mobile ?? "",
                        description: u.description ?? form.description ?? "",
                        roles: [...this.ChoosingRole],
                        bindSuccess: false,
                    };
                });

                if (this.ChoosingRole.length > 0) {
                    await this.loadRoleBindingUser(this.ChoosingRole, uids, rows);
                } else {
                    this.createdUsers = rows;
                    this.resultInfo = {
                        icon: "success",
                        title: "创建用户成功",
                        subTitle: `本次共创建 ${rows.length} 个用户`,
                    };
                    this.isResult = true;
                    this.submitFlag = 1;
                    this.onSwitchStatus(false);
                    msg.success("创建用户成功");
                }
            } catch (err) {
                this.submitFlag = 1;
                this.onSwitchStatus(false);
                console.error(err);
                msg.error(err?.message);
            }
        },
        /**
         * Bind roles
         * @param {Array} rid  Role ID list
         * @param {Array} uid  User ID list
         * @param {Array} rows Result table data, used to mark the binding result
         */
        async loadRoleBindingUser(rid, uid, rows) {
            let bindSuccess = true;
            try {
                await withDelay(() => RoleBindingUser({ roles: rid, users: uid }));
                msg.success({ message: "角色绑定成功" });
            } catch (err) {
                bindSuccess = false;
                msg.error(err?.message);
            } finally {
                rows.forEach((r) => (r.bindSuccess = bindSuccess));
                this.createdUsers = rows;
                this.resultInfo = bindSuccess
                    ? {
                          icon: "success",
                          title: "创建用户成功",
                          subTitle: `本次共创建 ${rows.length} 个用户，角色绑定成功`,
                      }
                    : {
                          icon: "warning",
                          title: "用户已创建，但角色绑定失败",
                          subTitle: `本次共创建 ${rows.length} 个用户，请到用户列表手动绑定角色`,
                      };
                this.isResult = true;
                this.submitFlag = 1;
                this.onSwitchStatus(false);
            }
        },

        onConfirmResult() {
            this.$router.push({ name: "users" });
        },

        onCance() {
            this.$router.push({ name: "users" });
        },
    },
    created() {
        this.handAddRow();
        this.loadGetRoles();
    },
};
</script>

<style scoped lang="less">
.outer-div {
    display: flex;
    flex-direction: column;
}
.row-container {
    display: flex;
    align-items: flex-start;
}
.row-space {
    margin-top: 20px;
}
.text-container {
    width: 100px;
    .text-top {
        padding-top: 8px;
        vertical-align: top;
        display: inline-block;
    }
}
.end-container {
    margin-left: 100px;
}
</style>
