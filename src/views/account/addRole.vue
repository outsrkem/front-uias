<template>
    <el-card>
        <template #header>
            <div class="card-header">
                <div class="header-title">用户添加到角色</div>
            </div>
        </template>

        <div>
            <el-table :data="allRole" style="width: 100%" v-loading="loading" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" />
                <el-table-column prop="name" label="Role Name" show-overflow-tooltip />
                <el-table-column prop="description" label="Description" show-overflow-tooltip />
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
import { GetRoles, RoleBindingUser } from "../../api/index.js";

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
            this.submitFlag = 0;
            this.loadRoleBindingUser(this.bindRole, this.ChoosingUser);
        },

        /** Get all role list */
        async loadGetRoles(page_size, page) {
            this.loading = true;
            try {
                const params = convertToLimitOffset(page, page_size);
                const res = await withDelay(() => GetRoles(params));
                this.allRole = res.payload?.items || [];
                this.pageTotal = res.payload?.page_info?.total || 0;
            } finally {
                this.loading = false;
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
