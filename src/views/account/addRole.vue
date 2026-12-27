<template>
    <el-card>
        <template #header>
            <div class="card-header">
                <div class="header-title">用户添加到角色</div>
            </div>
        </template>

        <div>
            <el-table :data="allRole" style="width: 100%" v-loading="loading" :row-class-name="rowClassName" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" :selectable="isSelectable" />
                <el-table-column prop="name" label="角色名称" show-overflow-tooltip />
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
                <el-table-column label="状态" width="100" align="center">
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
            <el-space>
                <el-button style="width: 120px" @click="onCancel">取消</el-button>
                <el-button style="width: 120px" type="primary" :loading="submitLoading" @click="onSubmit">确定</el-button>
            </el-space>
        </div>
    </el-card>
</template>

<script>
import Pagination from "../../components/pagination/pagination.vue";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { GetRoles, RoleBindingUser, RbacRelationsStatus } from "../../api/index.js";

export default {
    name: "AddRoleIndex",
    components: {
        Pagination,
    },
    data() {
        return {
            loading: false,
            allRole: [],
            bindRole: [],
            ChoosingUser: [],
            pageTotal: 0,
            pageSize: 10,
            page: 1,
            // Submit protection
            submitLoading: false,
            submitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        /** Format date */
        formatDate(time) {
            return formatTime(time);
        },

        /** 已绑定的行不可选 */
        isSelectable(row) {
            return !row.bound;
        },

        /** 已绑定的行加个样式 */
        rowClassName({ row }) {
            return row.bound ? "row-bound" : "";
        },

        /** Handle table selection change */
        handleSelectionChange(val) {
            this.bindRole = val.map((item) => item.id);
        },

        /** Page number change */
        onCurrentChange(p) {
            this.page = p;
            this.loadGetRoles(this.pageSize, p);
        },

        /** Page size change */
        onSizeChange(s) {
            this.pageSize = s;
            this.page = 1;
            this.loadGetRoles(s, 1);
        },

        /** Cancel and go back */
        onCancel() {
            const user_id = this.$route.params.user_id;
            this.$router.push({
                name: "settings",
                params: { user_id },
                query: { pane: "second" },
            });
        },

        /** Submit binding */
        onSubmit() {
            if (this.submitFlag === 0) return;
            if (this.bindRole.length === 0) {
                msg.warning("请选择要绑定的角色");
                return;
            }
            this.submitFlag = 0;
            this.loadRoleBindingUser(this.bindRole, this.ChoosingUser);
        },

        /** Get all role list（含绑定状态，一次性赋值避免跳动） */
        async loadGetRoles(page_size, page) {
            this.loading = true;
            try {
                const params = convertToLimitOffset(page, page_size);
                const res = await GetRoles(params);
                const roles = res.payload?.items || [];
                this.pageTotal = res.payload?.page_info?.total || 0;

                // 先查绑定状态，合并后再一次性赋值
                this.allRole = await this.mergeBindStatus(roles);
                this.bindRole = [];
            } finally {
                this.loading = false;
            }
        },

        /** 查询当前页角色与当前用户的绑定状态，返回合并后的列表 */
        async mergeBindStatus(roles) {
            if (!roles || roles.length === 0) return [];
            const userId = this.$route.params.user_id;
            const ids = roles.map((r) => r.id);
            try {
                const data = {
                    role: {
                        subject: { name: "user", id: userId },
                        ids,
                    },
                };
                const res = await withDelay(() => RbacRelationsStatus(data), 280);
                const relation = res.payload?.role || [];
                const boundSet = new Set(relation.filter((item) => item.bound).map((item) => item.id));
                return roles.map((r) => ({
                    ...r,
                    bound: boundSet.has(r.id),
                }));
            } catch (err) {
                // 绑定状态查询失败不阻塞列表展示，降级为全部可绑定
                msg.error(err?.message || "查询绑定关系失败");
                return roles.map((r) => ({ ...r, bound: false }));
            }
        },

        /** Bind user to role */
        async loadRoleBindingUser(roles, users) {
            this.submitLoading = true;
            try {
                const data = { roles, users };
                await withDelay(() => RoleBindingUser(data));
                msg.success("操作成功");
                this.submitFlag = 1;
                this.onCancel();
            } catch (err) {
                this.submitFlag = 1;
                msg.error(err?.message);
            } finally {
                this.submitLoading = false;
            }
        },
    },
    created() {
        this.ChoosingUser.push(this.$route.params.user_id);
        this.loadGetRoles(this.pageSize, this.page);
    },
};
</script>

<style scoped>
.row-bound {
    color: #909399;
    background-color: #f5f7fa;
}
</style>
