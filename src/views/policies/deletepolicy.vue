<template>
    <el-dialog v-model="dialogVisible" title="是否删除下列策略" width="850px" :close-on-click-modal="false" draggable>
        <div style="margin-left: 20px; margin-right: 20px">
            <el-table :data="vdata" style="width: 100%">
                <el-table-column prop="name" label="策略名称" show-overflow-tooltip />
                <el-table-column label="类型">
                    <template #default="scope">
                        <div v-if="scope.row.system"><span>系统策略</span></div>
                        <div v-else><span>自定义策略</span></div>
                    </template>
                </el-table-column>
                <el-table-column prop="description" label="描述" show-overflow-tooltip />
                <el-table-column label="创建时间">
                    <template #default="scope">{{ formatDate(scope.row.create_time) }}</template>
                </el-table-column>
            </el-table>
            <br />
            <div style="display: flex; justify-content: flex-end">
                <el-space>
                    <el-button style="width: 120px" @click="onCloseDialog()">取 消</el-button>
                    <el-button style="width: 120px" type="danger" :loading="deleteLoading" @click="onDeletePolicies()">确 定</el-button>
                </el-space>
            </div>
        </div>
    </el-dialog>
</template>

<script>
import { msg } from "../../utils/message.ts";
import { formatTime } from "../../utils/date.js";
import { DeletePolicies } from "../../api/index.js";

export default {
    name: "DeletePolicy",
    props: {
        vdata: {
            type: Array,
            default: () => [],
            required: true,
        },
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
        // 时间格式化
        formatDate(time) {
            return formatTime(time);
        },

        // 打开删除弹窗
        openDeletePoliciesDialog() {
            this.deleteSubmitFlag = 1;
            this.dialogVisible = true;
        },

        // 关闭删除弹窗
        onCloseDialog() {
            this.dialogVisible = false;
        },

        // 调用删除接口
        async loadDeletePolicies(params) {
            this.deleteLoading = true;
            try {
                await DeletePolicies(params);
                this.dialogVisible = false;
                msg.success("删除策略成功");
                this.$parent.onRefresh?.();
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.deleteLoading = false;
                this.deleteSubmitFlag = 1;
            }
        },

        // 确定删除
        onDeletePolicies() {
            if (this.deleteSubmitFlag === 0) return;
            this.deleteSubmitFlag = 0;
            // 提取策略ID
            const policyIds = this.vdata.map((item) => item.id);
            const data = { policy_ids: policyIds };
            this.loadDeletePolicies(data);
        },
    },
};
</script>
