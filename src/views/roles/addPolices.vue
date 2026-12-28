<template>
    <el-card style="margin-bottom: 20px">
        <template #header>
            <div class="card-header">
                <div class="header-title">角色添加策略</div>
            </div>
        </template>
        <div>
            <el-table :data="allPolicies" style="width: 100%" @selection-change="handleSelectionChange" v-loading="loading" :row-class-name="rowClassName">
                <el-table-column type="selection" width="55" :selectable="isSelectable" />
                <el-table-column prop="name" label="策略名称" />
                <el-table-column label="类型">
                    <template #default="scope">
                        <div v-if="scope.row.system"><span>系统策略</span></div>
                        <div v-else><span>自定义策略</span></div>
                    </template>
                </el-table-column>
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
            <div>
                <el-button style="width: 120px" @click="onCance">取消</el-button>
                <el-button style="width: 120px" type="primary" :loading="submitLoading" @click="onSubmit">确定</el-button>
            </div>
        </div>
    </el-card>
</template>

<script>
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import Pagination from "../../components/pagination/pagination.vue";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { GetPolicies, RoleBindingPolicies, RbacRelationsStatus } from "../../api/index.js";

export default {
    name: "AddPoliciesIndex",
    components: { Pagination },
    data() {
        return {
            loading: false,
            allPolicies: [],
            bindPolicies: [],
            ChoosingRole: [],
            pageTotal: 0,
            pageSize: 10,
            page: 1,
            // Submit protection
            submitLoading: false,
            submitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        formatDate(time) {
            return formatTime(time);
        },

        /** 已绑定的策略不可选 */
        isSelectable(row) {
            return !row.bound;
        },

        /** 已绑定的行加个样式 */
        rowClassName({ row }) {
            return row.bound ? "row-bound" : "";
        },

        handleSelectionChange(val) {
            this.bindPolicies = val.map((item) => item.id);
        },

        onCurrentChange(p) {
            this.page = p;
            this.loadGetPolicies(this.pageSize, p);
        },

        onSizeChange(s) {
            this.pageSize = s;
            this.page = 1;
            this.loadGetPolicies(s, 1);
        },

        onCance() {
            const role_id = this.$route.query.rid;
            this.$router.push({ path: "/roles/edit", query: { rid: role_id, pane: "second" } });
        },

        onSubmit() {
            if (this.submitFlag === 0) return;
            if (this.bindPolicies.length === 0) {
                msg.warning("请选择要绑定的策略");
                return;
            }
            this.submitFlag = 0;
            this.loadRoleBindingPolicies(this.ChoosingRole, this.bindPolicies);
        },

        /** 拉取策略列表 + 绑定状态，合并后一次性赋值*/
        async loadGetPolicies(page_size, page) {
            this.loading = true;
            try {
                const params = convertToLimitOffset(page, page_size);
                const res = await GetPolicies(params);
                const policies = res.payload?.items || [];
                this.pageTotal = res.payload?.page_info?.total || 0;

                this.allPolicies = await this.mergeBindStatus(policies);
                this.bindPolicies = [];
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.loading = false;
            }
        },

        /** 查询当前页策略与当前角色的绑定状态，返回合并后的列表 */
        async mergeBindStatus(policies) {
            if (!policies || policies.length === 0) return [];
            const roleId = this.$route.query.rid;
            const ids = policies.map((p) => p.id);
            try {
                const data = {
                    policy: {
                        subject: { name: "role", id: roleId },
                        ids,
                    },
                };
                const res = await withDelay(() => RbacRelationsStatus(data), 280);
                const relation = res.payload?.policy || [];
                const boundSet = new Set(relation.filter((item) => item.bound).map((item) => item.id));
                return policies.map((p) => ({
                    ...p,
                    bound: boundSet.has(p.id),
                }));
            } catch (err) {
                msg.error(err?.message || "查询绑定关系失败");
                return policies.map((p) => ({ ...p, bound: false }));
            }
        },

        loadRoleBindingPolicies: function (roles_id, policies_id) {
            this.submitLoading = true;
            this.loading = true;
            const data = { roles: roles_id, policies: policies_id };
            withDelay(() => RoleBindingPolicies(data))
                .then(() => {
                    msg.success("操作成功 ");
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
        this.loadGetPolicies(this.pageSize, this.page);
    },
};
</script>

<style scoped>
.row-bound {
    color: #909399;
    background-color: #f5f7fa;
}
</style>
