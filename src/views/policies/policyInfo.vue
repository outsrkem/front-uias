<template>
    <el-card style="margin-bottom: 10px">
        <template #header>
            <div class="my_refresh">
                <el-row>
                    <div class="header-title">策略信息</div>
                </el-row>
                <el-space>
                    <el-button :disabled="!policyInfo.id" @click="onEditPolicy"> 编辑 </el-button>
                    <el-button type="primary" :icon="Refresh" @click="onRefresh" :loading="loading">刷新</el-button>
                </el-space>
            </div>
        </template>
        <el-descriptions :column="2" v-loading="loading">
            <el-descriptions-item width="50%" label="策略名称">{{ policyInfo.name }}</el-descriptions-item>
            <el-descriptions-item label="策略ID">{{ policyInfo.id }}</el-descriptions-item>
            <el-descriptions-item label="描述">{{ policyInfo.description }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(policyInfo.create_time) }}</el-descriptions-item>
        </el-descriptions>
    </el-card>
    <el-card>
        <el-tabs v-model="activeName" @tab-change="tabChange">
            <el-tab-pane label="策略内容" name="first">
                <div style="width: auto" v-loading="contentLoading">
                    <div class="code-container">
                        <pre class="codepre">{{ policyInfo.permit }}</pre>
                    </div>
                </div>
            </el-tab-pane>
            <el-tab-pane label="所属角色" name="second">
                <div>
                    <el-table :data="roles" style="width: 100%" v-loading="rolesLoading">
                        <el-table-column prop="name" label="角色名称" />
                        <el-table-column prop="description" label="描述" show-overflow-tooltip />
                    </el-table>
                </div>
                <div class="pagination">
                    <Pagination :pageTotal="rolePageTotal" :pageSize="rolePageSize" @CurrentChange="onRoleCurrentChange" @SizeChange="onRoleSizeChange" />
                </div>
            </el-tab-pane>
        </el-tabs>
    </el-card>
</template>

<script>
import { Refresh } from "@element-plus/icons-vue";
import Pagination from "../../components/pagination/pagination.vue";
import { formatTime } from "../../utils/date.js";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import { msg } from "../../utils/message.ts";
import { SelectPolicyInfo, SelectRolesFromPolicy } from "../../api/index.js";

export default {
    name: "PolicyInfoIndex",
    components: {
        Pagination,
    },
    setup() {
        return { Refresh };
    },
    data() {
        return {
            loading: false,
            policyId: "",
            policyInfo: {},
            roles: [],
            activeName: "first",
            // Tab 级 loading
            contentLoading: false,
            rolesLoading: false,
            // 所属角色分页
            rolePageTotal: 0,
            rolePageSize: 10,
            rolePage: 1,
        };
    },
    methods: {
        // 时间格式化
        formatDate(time) {
            return formatTime(time);
        },

        // 获取策略详情（同时驱动顶部卡片 + 策略内容 loading）
        async loadGetPoliciesInfo(policyId) {
            this.loading = true;
            this.contentLoading = true;
            try {
                const res = await withDelay(() => SelectPolicyInfo({ pid: policyId }));
                this.policyInfo = res.payload?.policy || {};
            } catch (err) {
                msg.error(err?.message);
                this.policyInfo = {};
            } finally {
                this.loading = false;
                this.contentLoading = false;
            }
        },

        // 获取关联角色列表（驱动所属角色 loading，分页）
        async loadSelectRolesFromPolicy(policyId) {
            this.rolesLoading = true;
            try {
                const res = await withDelay(() =>
                    SelectRolesFromPolicy(
                        {
                            policy_id: policyId,
                        },
                        { ...convertToLimitOffset(this.rolePage, this.rolePageSize) },
                    ),
                );
                this.roles = res.payload?.roles || [];
                this.rolePageTotal = res.payload?.page_info?.total || 0;
            } catch (err) {
                msg.error(err?.message);
                this.roles = [];
                this.rolePageTotal = 0;
            } finally {
                this.rolesLoading = false;
            }
        },

        // 所属角色分页切换
        onRoleCurrentChange(p) {
            this.rolePage = p;
            this.loadSelectRolesFromPolicy(this.policyId);
        },

        // 所属角色每页条数切换
        onRoleSizeChange(s) {
            this.rolePageSize = s;
            this.rolePage = 1;
            this.loadSelectRolesFromPolicy(this.policyId);
        },

        // tab 切换：仅保存状态到路由，不重新拉数据
        tabChange(val) {
            this.$router.push({ query: { ...this.$route.query, pane: val } });
        },

        // 编辑策略：跳转到策略编辑页
        onEditPolicy() {
            if (!this.policyInfo.id) return;
            this.$router.push(`/policies/edit/${this.policyInfo.id}`);
        },

        // 统一刷新：上下卡片同时刷新（并行拉策略详情 + 关联角色）
        async onRefresh() {
            if (this.loading) return;
            await Promise.all([this.loadGetPoliciesInfo(this.policyId), this.loadSelectRolesFromPolicy(this.policyId)]);
        },
    },
    created() {
        this.policyId = this.$route.params.policy_id;
        const pane = this.$route.query.pane;
        if (pane) this.activeName = pane;
        this.onRefresh();
    },
};
</script>

<style scoped lang="less">
.code-container {
    position: relative;
    max-height: 600px;
    overflow: auto;
    margin-top: 10px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 10px;
    background-color: #f5f5f5;
}
.codepre {
    box-sizing: border-box;
    white-space: pre-wrap;
    white-space: -moz-pre-wrap;
    white-space: -pre-wrap;
    white-space: -o-pre-wrap;
    word-wrap: break-word;
    overflow: auto;
    font-family: "Menlo", "Monaco", "Consolas", "Courier New", monospace;
    font-size: 13px;
    padding: 1px;
    margin-top: 0px;
    margin-bottom: 0px;
    line-height: 1.2;
    color: #333333;
    word-break: break-all;
    word-wrap: break-word;
    border-radius: 4px;
    background-color: #f5f5f5;
}
</style>
