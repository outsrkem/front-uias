<template>
    <div class="settings-container">
        <el-card class="box-card">
            <template #header>
                <div class="my_refresh">
                    <el-space>
                        <span>策略管理</span>
                    </el-space>
                    <el-space>
                        <el-button type="success" @click="onCreatePolicy()">新建策略</el-button>
                        <el-button type="primary" :icon="Refresh" @click="onRefresh" :loading="loading">刷新</el-button>
                    </el-space>
                </div>
            </template>
            <MyTable :data="tableData" :columns="columns" v-loading="loading">
                <template #name="{ row }">
                    <el-button link type="primary" @click="onPolicyInfo(row.id)">{{ row.name }}</el-button>
                </template>

                <template #type="{ row }">
                    <div v-if="row.system"><span>系统策略</span></div>
                    <div v-else><span>自定义策略</span></div>
                </template>
                <template #update_time="{ row }">
                    {{ formatDate(row.update_time) }}
                </template>
                <template #action="{ row }">
                    <el-space>
                        <el-button link type="primary" :disabled="!row.editable" @click="onSelectService(row)">编辑</el-button>
                        <el-button link type="primary" :disabled="!row.deletable" @click="onDeletePolicies(row)">删除</el-button>
                    </el-space>
                </template>
            </MyTable>
            <div class="pagination">
                <Pagination :pageTotal="pageTotal" :pageSize="pageSize" @CurrentChange="onCurrentChange" @SizeChange="onSizeChange" />
            </div>
        </el-card>
        <DeletePolicy ref="DeletePolicy" :vdata="delPolicy.data"></DeletePolicy>
    </div>
</template>

<script>
import { Refresh } from "@element-plus/icons-vue";
import MyTable from "../../components/MyTable/MyTable.vue";
import Pagination from "../../components/pagination/pagination.vue";
import DeletePolicy from "./deletepolicy.vue";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { withDelay, convertToLimitOffset } from "../../utils/common.js";
import { GetPolicies } from "../../api/index.js";

export default {
    name: "PoliciesIndex",
    components: {
        MyTable,
        Pagination,
        DeletePolicy,
    },
    setup() {
        return {
            Refresh,
        };
    },
    data() {
        return {
            tableData: [],
            loading: false,
            pageTotal: 0,
            pageSize: 10,
            page: 1,
            delPolicy: {
                data: [],
            },
            // 表格列配置
            columns: [
                { label: "策略名称", slot: "name" },
                { label: "类型", slot: "type" },
                { label: "描述", prop: "description" },
                { label: "更新时间", slot: "update_time" },
                { label: "操作", slot: "action" },
            ],
        };
    },
    methods: {
        // 时间格式化
        formatDate(time) {
            return formatTime(time);
        },

        // 获取策略列表
        async loadGetPolicies(pageSize, page) {
            this.loading = true;
            try {
                const params = convertToLimitOffset(page, pageSize);
                const res = await withDelay(() => GetPolicies(params));
                this.tableData = res.payload?.items || [];
                this.pageTotal = res.payload?.page_info?.total || 0;
            } catch (err) {
                msg.error(err?.message);
                this.tableData = [];
            } finally {
                this.loading = false;
            }
        },

        // 统一加载数据（公共方法）
        loadData() {
            this.loadGetPolicies(this.pageSize, this.page);
        },

        // 刷新（保持当前页）
        onRefresh() {
            this.loadData();
        },

        // 切换页码
        onCurrentChange(page) {
            this.page = page;
            this.loadData();
        },

        // 切换每页条数
        onSizeChange(size) {
            this.pageSize = size;
            this.page = 1;
            this.loadData();
        },

        // 编辑策略
        onSelectService(row) {
            this.$router.push(`/policies/edit/${row.id}`);
        },

        // 新建策略
        onCreatePolicy() {
            this.$router.push({ name: "createPolicy" });
        },

        // 查看策略详情
        onPolicyInfo(id) {
            this.$router.push({
                name: "policyInfo",
                params: { policy_id: id },
            });
        },

        // 删除策略
        onDeletePolicies(row) {
            this.$refs.DeletePolicy.openDeletePoliciesDialog();
            this.delPolicy.data = [row];
        },
    },
    created() {
        this.onRefresh();
    },
};
</script>
