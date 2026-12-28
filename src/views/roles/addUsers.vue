<template>
    <el-card style="margin-bottom: 20px">
        <template #header>
            <div class="my_refresh">
                <div>角色添加用户</div>
                <div>
                    <el-input
                        v-model="searchAccountQuery"
                        style="width: 400px"
                        placeholder="按账号搜索（默认当前页搜索，回车进行远程搜索）"
                        clearable
                        @change="onSearch()" />
                </div>
            </div>
        </template>
        <div>
            <el-table :data="allUsers" style="width: 100%" @selection-change="handleSelectionChange" v-loading="loading" :row-class-name="rowClassName">
                <el-table-column type="selection" width="55" :selectable="isSelectable" />
                <el-table-column prop="account" label="账号名称" />
                <el-table-column prop="username" label="用户名" />
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
                <el-table-column label="状态">
                    <template #default="scope">
                        <div class="icon" v-if="scope.row.enabled" style="display: flex; align-items: center">
                            <el-icon :size="16" style="color: #50d4ab; padding-right: 10px"><SuccessFilled /></el-icon>
                            <span>启用</span>
                        </div>
                        <div class="icon" v-else>
                            <el-icon :size="16" style="color: #adb0b8; padding-right: 10px"><RemoveFilled /></el-icon>
                            <span>禁用</span>
                        </div>
                    </template>
                </el-table-column>
                <el-table-column label="上次登录时间">
                    <template #default="scope">{{ formatDate(scope.row.last_login_at) }}</template>
                </el-table-column>
                <el-table-column label="绑定状态" width="100" align="center">
                    <template #default="{ row }">
                        <span class="status-tag" :class="row.bound ? 'status-tag--bound' : 'status-tag--bindable'">
                            {{ row.bound ? "已绑定" : "可绑定" }}
                        </span>
                    </template>
                </el-table-column>
            </el-table>
        </div>

        <div class="end-container">
            <div>
                <Pagination :pageTotal="pageTotal" :pageSize="pageSize" @CurrentChange="onCurrentChange" @SizeChange="onSizeChange" />
            </div>
            <div>
                <el-button style="width: 120px" @click="onCance">取消</el-button>
                <el-button style="width: 120px" type="primary" :loading="submitLoading" @click="onSubmit">确定</el-button>
            </div>
        </div>
    </el-card>
</template>

<script>
import { SuccessFilled, RemoveFilled } from "@element-plus/icons-vue";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import Pagination from "../../components/pagination/pagination.vue";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { GetAccount, RoleBindingUser, SearchAccount, RbacRelationsStatus } from "../../api/index.js";

export default {
    name: "AddUsersIndex",
    components: { Pagination, SuccessFilled, RemoveFilled },
    data() {
        return {
            loading: false,
            allUsers: [],
            bindUser: [],
            ChoosingRole: [],
            pageTotal: 0,
            pageSize: 10,
            page: 1,
            searchAccountQuery: "",
            // Submit protection
            submitLoading: false,
            submitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        formatDate(time) {
            return formatTime(time);
        },

        /** 已绑定的用户不可选；同时保留原有 editable 约束（如账号禁用不可选） */
        isSelectable(row) {
            return row.editable !== false && !row.bound;
        },

        /** 已绑定的行加个样式 */
        rowClassName({ row }) {
            return row.bound ? "row-bound" : "";
        },

        handleSelectionChange(val) {
            this.bindUser = val.map((item) => item.id);
        },

        onCurrentChange(p) {
            this.page = p;
            if (this.searchAccountQuery === "") {
                this.loadGetAccount(this.pageSize, p);
            } else {
                this.loadSearchAccount(this.searchAccountQuery, this.pageSize, p);
            }
        },

        onSizeChange(s) {
            this.pageSize = s;
            this.page = 1;
            if (this.searchAccountQuery === "") {
                this.loadGetAccount(s, 1);
            } else {
                this.loadSearchAccount(this.searchAccountQuery, s, 1);
            }
        },

        onSearch() {
            if (this.searchAccountQuery === "") {
                this.loadGetAccount(this.pageSize, this.page);
            } else {
                this.page = 1;
                this.loadSearchAccount(this.searchAccountQuery, this.pageSize, this.page);
            }
        },

        onCance() {
            const role_id = this.$route.query.rid;
            this.$router.push({ path: "/roles/edit", query: { rid: role_id, pane: "first" } });
        },

        onSubmit() {
            if (this.submitFlag === 0) return;
            if (this.bindUser.length === 0) {
                msg.warning("请选择要绑定的用户");
                return;
            }
            this.submitFlag = 0;
            this.loadRoleBindingUser(this.ChoosingRole, this.bindUser);
        },

        /** 拉取用户列表 + 绑定状态，合并后一次性赋值 */
        loadGetAccount: function (page_size, page) {
            this.loading = true;
            const params = convertToLimitOffset(page, page_size);
            GetAccount(params)
                .then(async (res) => {
                    const users = res.payload?.items || [];
                    this.pageTotal = res.payload?.page_info?.total || 0;
                    this.allUsers = await this.mergeBindStatus(users);
                    this.bindUser = [];
                })
                .catch((err) => {
                    msg.error(err?.message);
                })
                .finally(() => {
                    this.loading = false;
                });
        },

        /** 搜索用户列表 + 绑定状态，合并后一次性赋值 */
        loadSearchAccount: function (k, s = 10, p = 1) {
            this.loading = true;
            const params = { k: k, p: p, s: s };
            SearchAccount(params)
                .then(async (res) => {
                    const users = res.payload?.items || [];
                    this.pageTotal = res.payload?.page_info?.total || 0;
                    this.allUsers = await this.mergeBindStatus(users);
                    this.bindUser = [];
                })
                .catch((err) => {
                    msg.error(err?.message);
                })
                .finally(() => {
                    this.loading = false;
                });
        },

        /** 查询当前页用户与当前角色的绑定状态，返回合并后的列表 */
        async mergeBindStatus(users) {
            if (!users || users.length === 0) return [];
            const roleId = this.$route.query.rid;
            const ids = users.map((u) => u.id);
            try {
                const data = {
                    user: {
                        subject: { name: "role", id: roleId },
                        ids,
                    },
                };
                const res = await withDelay(() => RbacRelationsStatus(data), 280);
                const relation = res.payload?.user || [];
                const boundSet = new Set(relation.filter((item) => item.bound).map((item) => item.id));
                return users.map((u) => ({
                    ...u,
                    bound: boundSet.has(u.id),
                }));
            } catch (err) {
                msg.error(err?.message || "查询绑定关系失败");
                return users.map((u) => ({ ...u, bound: false }));
            }
        },

        loadRoleBindingUser: function (rid, uid) {
            this.submitLoading = true;
            this.loading = true;
            const data = { roles: rid, users: uid };
            withDelay(() => RoleBindingUser(data))
                .then(() => {
                    msg.success("添加成功");
                    this.onCance();
                })
                .catch((err) => {
                    msg.error(err?.message);
                })
                .finally(() => {
                    this.loading = false;
                    this.submitLoading = false;
                    this.submitFlag = 1;
                });
        },
    },
    created() {
        this.ChoosingRole.push(this.$route.query.rid);
        this.loadGetAccount(this.pageSize, this.page);
    },
};
</script>

<style scoped>
.row-bound {
    color: #909399;
    background-color: #f5f7fa;
}
</style>
