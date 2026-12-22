<template>
    <el-dialog v-model="dialogVisible" title="是否删除下列角色" width="850px" :close-on-click-modal="false" draggable>
        <div style="margin-left: 20px; margin-right: 20px">
            <el-table :data="vdata" style="width: 100%">
                <el-table-column prop="name" label="角色名称" show-overflow-tooltip />
                <el-table-column prop="users" label="用户数" show-overflow-tooltip />
                <el-table-column prop="policies" label="策略数" show-overflow-tooltip />
                <el-table-column label="创建时间">
                    <template #default="scope">{{ formatDate(scope.row.create_time) }}</template>
                </el-table-column>
            </el-table>
            <br />
            <div style="display: flex; justify-content: flex-end">
                <el-space>
                    <el-button style="width: 120px" @click="onCloseDialog()">取 消</el-button>
                    <el-button style="width: 120px" type="danger" :loading="deleteLoading" @click="onDeleteRole()">确 定</el-button>
                </el-space>
            </div>
        </div>
    </el-dialog>
</template>

<script>
import { msg } from "../../utils/message.ts";
import { formatTime } from "../../utils/date.js";
import { DeleteRoles } from "../../api/index.js";

export default {
    name: "DeleteRole",
    props: {
        vdata: Array,
    },
    data() {
        return {
            dialogVisible: false,
            // Submit protection
            deleteLoading: false,
            deleteSubmitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    component() {},
    methods: {
        formatDate(time) {
            return formatTime(time);
        },
        openDeleteRoleDialog() {
            this.deleteSubmitFlag = 1;
            this.dialogVisible = true;
        },
        onCloseDialog() {
            this.dialogVisible = false;
        },
        loadDeleteRole: function (data) {
            this.deleteLoading = true;
            DeleteRoles(data)
                .then(() => {
                    this.dialogVisible = false;
                    msg.success("删除角色成功");
                    this.$parent.onRefresh();
                })
                .catch((err) => {
                    msg.error(err?.message);
                })
                .finally(() => {
                    this.deleteLoading = false;
                    this.deleteSubmitFlag = 1;
                });
        },

        onDeleteRole() {
            if (this.deleteSubmitFlag === 0) return;
            this.deleteSubmitFlag = 0;
            let rid = [];
            this.vdata.map((item) => {
                rid.push(item.id);
            });
            let data = { role_ids: rid };
            this.loadDeleteRole(data);
        },
    },
};
</script>

<style scoped></style>
