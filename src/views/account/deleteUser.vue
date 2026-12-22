<template>
    <el-dialog
        v-model="dialogVisible"
        :close-on-click-modal="false"
        draggable
        title="是否删除下列用户？"
        width="850"
        style="padding-right: 35px; padding-left: 35px">
        <el-table :data="vdata" style="width: 100%">
            <el-table-column prop="account" label="账号名称" show-overflow-tooltip />
            <el-table-column prop="username" label="用户名" show-overflow-tooltip />

            <el-table-column label="状态">
                <template #default="scope">
                    <div class="icon" v-if="scope.row.enabled">
                        <SvgIcon name="SuccessFilled" class="table-icon-enabled" style="padding-right: 5px" />
                        <span>启用</span>
                    </div>
                    <div class="icon" v-else>
                        <SvgIcon name="RemoveFilled" class="table-icon-disabled" style="padding-right: 5px" />
                        <span>禁用</span>
                    </div>
                </template>
            </el-table-column>

            <el-table-column label="最近登录时间" show-overflow-tooltip>
                <template #default="scope">
                    {{ formatDate(scope.row.last_login_at) }}
                </template>
            </el-table-column>
        </el-table>

        <div style="display: flex; justify-content: flex-end; margin-top: 16px">
            <el-space>
                <el-button style="width: 120px" @click="onCloseDialog">取消</el-button>
                <el-button style="width: 120px" type="danger" :loading="deleteLoading" @click="onDeleteUser">确定</el-button>
            </el-space>
        </div>
    </el-dialog>
</template>

<script>
import SvgIcon from "../../components/SvgIcon/SvgIcon.vue";
import { msg } from "../../utils/message.ts";
import { formatTime } from "../../utils/date.js";
import { withDelay } from "../../utils/common.js";
import { DeleteAccount } from "../../api/index.js";

export default {
    name: "DeleteUser",
    props: {
        vdata: {
            type: Array,
            default: () => [],
        },
    },
    components: {
        SvgIcon,
    },
    data() {
        return {
            dialogVisible: false,
            // Submit protection
            deleteLoading: false,
            deleteSubmitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        /** Date format utility */
        formatDate: formatTime,

        /** Open delete confirmation dialog */
        openDeleteUserDialog() {
            this.deleteSubmitFlag = 1;
            this.dialogVisible = true;
        },

        /** Close dialog */
        onCloseDialog() {
            this.dialogVisible = false;
        },

        /** Request delete account api */
        async loadDeleteAccount(data) {
            this.deleteLoading = true;
            try {
                await withDelay(() => DeleteAccount(data));
                this.dialogVisible = false;
                this.$parent?.onRefresh?.();
                msg.success("删除成功");
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.deleteLoading = false;
                this.deleteSubmitFlag = 1;
            }
        },

        /** Confirm delete operation */
        onDeleteUser() {
            if (this.deleteSubmitFlag === 0) return;
            this.deleteSubmitFlag = 0;
            const userIds = this.vdata.map((item) => item.id);
            const data = { user_ids: userIds };
            this.loadDeleteAccount(data);
        },
    },
};
</script>

<style scoped>
.icon {
    display: flex;
    align-items: center;
}
</style>
