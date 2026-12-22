<template>
    <el-card style="margin-bottom: 20px">
        <template #header>
            <div class="card-header">
                <div class="header-title">角色添加策略</div>
            </div>
        </template>
        <div>
            <el-table :data="allPolicies" style="width: 100%" @selection-change="handleSelectionChange" v-loading="loading">
                <el-table-column type="selection" width="55" :selectable="selected" />
                <el-table-column prop="name" label="策略名称" />
                <el-table-column label="类型">
                    <template #default="scope">
                        <div v-if="scope.row.system"><span>系统策略</span></div>
                        <div v-else><span>自定义策略</span></div>
                    </template>
                </el-table-column>
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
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
import { withDelay } from "../../utils/common.js";
import Pagination from "../../components/pagination/pagination.vue";
import { convertToLimitOffset } from "../../utils/common.js";
import { formatTime } from "../../utils/date.js";
import { msg } from "../../utils/message.ts";
import { GetPolicies, RoleBindingPolicies } from "../../api/index.js";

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
        handleSelectionChange(val) {
            let list = [];
            val.map((item) => {
                list.push(item.id);
            });
            this.bindPolicies = list;
        },
        selected() {
            // console.log(row);
            return true;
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
            this.submitFlag = 0;
            this.loadRoleBindingPolicies(this.ChoosingRole, this.bindPolicies);
        },
        loadGetPolicies: function (page_size, page) {
            this.loading = true;
            const params = convertToLimitOffset(page, page_size);
            withDelay(() => GetPolicies(params))
                .then((res) => {
                    this.allPolicies = res.payload.items;
                    this.pageTotal = res.payload.page_info.total;
                })
                .catch((err) => {
                    msg.error(err?.message);
                })
                .finally(() => {
                    this.loading = false;
                });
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
