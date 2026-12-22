<!-- CreatePolicy.vue -->
<template>
    <el-card class="box-card">
        <template #header>
            <div class="card-header">
                <div class="header-title">新建策略</div>
            </div>
        </template>
        <PolicyForm ref="policyForm" :showOperationButtons="true" :defaultExpand="true" />
        <div class="end-container">
            <div style="margin-right: 20px">
                <el-space>
                    <el-button style="width: 120px" @click="onCancel">取消</el-button>
                    <el-button style="width: 120px" type="primary" @click="onCreatePolicy" :loading="createLoading"> 创建策略 </el-button>
                </el-space>
            </div>
        </div>
    </el-card>
</template>

<script>
import PolicyForm from "./PolicyBaseForm.vue";
import { msg } from "../../utils/message.ts";
import { withDelay } from "../../utils/common.js";
import { CreatePolicy } from "../../api/index.js";

export default {
    components: { PolicyForm },
    data() {
        return {
            formData: null,
            createLoading: false,
            createSubmitFlag: 1,
        };
    },
    methods: {
        async onCreatePolicy() {
            if (this.createSubmitFlag === 0) return;
            this.createSubmitFlag = 0;

            const isValid = await this.$refs.policyForm.validate();
            if (!isValid) {
                this.createSubmitFlag = 1;
                return;
            }

            this.formData = this.$refs.policyForm.getFormData();

            this.createLoading = true;
            try {
                const data = {
                    policy: {
                        name: this.formData.name,
                        description: this.formData.description,
                        permit: this.formData.permit,
                    },
                };
                await withDelay(() => CreatePolicy(data));
                msg.success("创建成功");
                this.$router.push({ name: "policies" });
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.createLoading = false;
                this.createSubmitFlag = 1;
            }
        },
        onCancel() {
            this.$router.push({ name: "policies" });
        },
    },
};
</script>

<style scoped>
.end-container {
    margin-left: 100px;
}
</style>
