<template>
    <div class="flex gap-2 annotation-wrap" v-loading="loading">
        <el-tag
            v-for="tag in dynamicTags"
            :key="tag"
            :closable="delLoadingTag !== tag"
            :disable-transitions="false"
            :class="{ 'tag-deleting': delLoadingTag === tag }"
            @close="delTag(tag)">
            <span class="tag-content">
                <el-icon v-if="delLoadingTag === tag" class="is-loading tag-loading-icon">
                    <Loading />
                </el-icon>
                <span>{{ tag }}</span>
            </span>
        </el-tag>

        <el-input v-if="inputVisible" ref="InputRef" v-model="inputValue" class="w-20" @keyup.enter="handleInputConfirm" @blur="handleInputConfirm" />
        <el-button v-else :loading="addLoading" @click="showInput"> + New Tag </el-button>
    </div>
</template>

<script>
import { Loading } from "@element-plus/icons-vue";
import { withDelay } from "../../utils/common.js";
import { msg } from "../../utils/message.ts";
import { GetAnnotation, DelAnnotation, AddAnnotation } from "../../api/index.js";

export default {
    name: "AnnotationTab",
    components: { Loading },
    props: {
        vdata: {
            type: Object,
            default: () => ({ id: "" }),
            required: true,
        },
    },
    data() {
        return {
            inputValue: "",
            dynamicTags: [],
            inputVisible: false,
            // 列表刷新 loading
            loading: false,
            // Submit protection
            addLoading: false,
            addSubmitFlag: 1, // 1=submittable, 0=submitting
            delLoadingTag: "",
            delSubmitFlag: 1, // 1=submittable, 0=submitting
        };
    },
    methods: {
        /** Get tag list from API */
        async loadGetAnnotation() {
            this.loading = true;
            try {
                const res = await withDelay(() => GetAnnotation({ uid: this.vdata.id }));
                this.dynamicTags = res.payload?.annotation?.label || [];
            } catch (err) {
                msg.error(err?.message);
                this.dynamicTags = [];
            } finally {
                this.loading = false;
            }
        },

        /** Delete tag */
        async delTag(tag) {
            if (this.delSubmitFlag === 0) return;
            this.delSubmitFlag = 0;
            this.delLoadingTag = tag;
            try {
                await withDelay(() => DelAnnotation({ uid: this.vdata.id }, { annotation: { label: [tag] } }));
                await this.onRefresh();
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.delSubmitFlag = 1;
                this.delLoadingTag = "";
            }
        },

        /** Add new tag */
        async addTag(tag) {
            if (this.addSubmitFlag === 0) return;
            this.addSubmitFlag = 0;
            this.addLoading = true;
            try {
                await withDelay(() => AddAnnotation({ uid: this.vdata.id }, { annotation: { label: [tag] } }));
                await this.onRefresh();
            } catch (err) {
                msg.error(err?.message);
            } finally {
                this.addSubmitFlag = 1;
                this.addLoading = false;
            }
        },

        /** Show input and auto focus */
        showInput() {
            if (this.addSubmitFlag === 0) return;
            this.inputVisible = true;
            this.$nextTick(() => {
                this.$refs.InputRef?.focus();
            });
        },

        /** Confirm input value */
        handleInputConfirm() {
            const tag = this.inputValue.trim();
            if (tag) {
                this.addTag(tag);
            }
            this.inputVisible = false;
            this.inputValue = "";
        },

        /** Refresh tag list */
        onRefresh() {
            return this.loadGetAnnotation();
        },
    },
    created() {
        this.onRefresh();
    },
};
</script>

<style scoped lang="less">
.flex {
    display: flex;
}
.gap-2 {
    gap: 0.5rem;
}
.w-20 {
    width: 5rem;
}
.annotation-wrap {
    padding: 8px 0;
    min-height: 100px;
    align-items: flex-start;
    flex-wrap: wrap;
}
.tag-content {
    display: inline-flex;
    align-items: center;
    gap: 4px;
}
.tag-loading-icon {
    font-size: 12px;
}

.annotation-wrap :deep(.el-tag) {
    height: 32px;
    line-height: 30px;
    padding: 0 14px;
    font-size: 14px;
    font-weight: 500;
    border-radius: 8px;
    background-color: #fff7e6;
    border: 1px solid #ffd591;
    color: #d46b08;
    transition: all 0.2s ease;
}

.annotation-wrap :deep(.el-tag:hover) {
    background-color: #ffe7ba;
    border-color: #fa8c16;
    color: #ad4e00;
}

.annotation-wrap :deep(.el-tag .el-tag__close) {
    color: #d46b08;
    margin-left: 6px;
}
.annotation-wrap :deep(.el-tag .el-tag__close:hover) {
    background-color: #d46b08;
    color: #ffffff;
}

.annotation-wrap :deep(.el-tag.tag-deleting) {
    background-color: #f4f4f5;
    border-color: #d3d4d6;
    color: #909399;
    opacity: 0.7;
}

.annotation-wrap :deep(.el-button) {
    height: 32px;
}
</style>
