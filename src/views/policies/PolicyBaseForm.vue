<!-- src/views/policies/PolicyBaseForm.vue -->
<style scoped lang="less" src="./PolicyBaseForm.less"></style>
<template>
    <el-form size="default" :model="policyForm" :rules="formRules" ref="policyFormRef" label-width="100px" style="max-width: 80%">
        <el-form-item label="策略名称" prop="name">
            <el-input v-model="policyForm.name" placeholder="请输入策略名称" />
        </el-form-item>
        <el-form-item label="配置方式">
            <el-segmented v-model="pzst" :options="segmentedOptions" @change="syncModeChange" />
        </el-form-item>
        <el-form-item label="策略内容">
            <template v-if="pzst === 'stms'">
                <div
                    class="container"
                    v-for="(item, index) in statementList"
                    :key="index"
                    :style="{ marginBottom: index === statementList.length - 1 ? '0' : '10px' }">
                    <div class="header">
                        <div class="toggle" @click="item.isOpen = !item.isOpen">
                            <SvgIcon name="IconCaretDown" :style="{ transform: item.isOpen ? 'rotate(180deg)' : '' }" />
                        </div>
                        <div class="cards">
                            <div class="card-section" :class="{ selected: item.plane === 'A' }" style="cursor: pointer" @click="switchTab(index, 'A')">
                                <div style="width: 16px; height: 16px; display: flex; align-items: center; justify-content: center">
                                    <SvgIcon name="IconRichTextAlignRight" />
                                </div>
                                <span class="text">{{ item.effect === "Allow" ? "允许" : "拒绝" }}</span>
                            </div>
                            <div class="card-section" :class="{ selected: item.plane === 'B' }" style="cursor: pointer" @click="switchTab(index, 'B')">
                                <div style="width: 16px; height: 16px; display: flex; align-items: center; justify-content: center">
                                    <SvgIcon name="IconRichTextAlignRight" />
                                </div>
                                <span class="text">{{ getServiceLabel(item.service) }}</span>
                            </div>
                            <div class="card-section" :class="{ selected: item.plane === 'C' }" style="cursor: pointer" @click="switchTab(index, 'C')">
                                <div style="width: 16px; height: 16px; display: flex; align-items: center; justify-content: center">
                                    <SvgIcon name="IconRichTextAlignRight" />
                                </div>
                                <span class="text">
                                    {{ item.actions.selected.length ? item.actions.selected.length + "项操作" : "操作" }}
                                </span>
                            </div>
                        </div>
                        <div class="tools">
                            <div class="tools-btn" title="添加" @click="handleClone(index)"><SvgIcon name="copy" /></div>
                            <div class="tools-btn" title="删除" @click="handleDelete(index)"><SvgIcon name="delete" /></div>
                        </div>
                    </div>
                    <div class="body" v-show="item.isOpen">
                        <div v-if="item.plane === 'A'">
                            <el-radio-group
                                v-model="item.effect"
                                @change="
                                    () => {
                                        switchTabAuto(index, 'B');
                                        syncViewToJson();
                                    }
                                ">
                                <el-radio border value="Allow">允许</el-radio>
                                <el-radio border value="Deny">拒绝</el-radio>
                            </el-radio-group>
                        </div>
                        <div v-if="item.plane === 'B'" style="width: 400px">
                            <el-select v-model="item.service" placeholder="请选择服务" @change="handleSelectService(index, $event)">
                                <el-option v-for="(it, idx) in initFromData.service" :key="idx" :label="it.title + '(' + it.name + ')'" :value="it.id" />
                            </el-select>
                        </div>
                        <div v-if="item.plane === 'C'">
                            <div v-if="item.DisplayTips1">
                                <el-text type="warning">请先选择服务</el-text>
                            </div>
                            <div v-if="item.DisplayTips2">
                                <el-text type="danger">该服务没有action</el-text>
                            </div>
                            <div style="flex-direction: column">
                                <div v-if="item.actions.ListOnly.length > 0" class="action-bor">
                                    <div class="line-tag tag-blue">列表</div>
                                    <el-checkbox-group class="action-group" v-model="item.actions.selected" @change="syncViewToJson">
                                        <div class="row" v-for="(it, idx) in item.actions.ListOnly" :key="idx">
                                            <el-checkbox :value="it.name">{{ it.title }}</el-checkbox>
                                        </div>
                                    </el-checkbox-group>
                                </div>
                                <div v-if="item.actions.ReadOnly.length > 0" class="action-bor">
                                    <div class="line-tag tag-green">只读</div>
                                    <el-checkbox-group class="action-group" v-model="item.actions.selected" @change="syncViewToJson">
                                        <div class="row" v-for="(it, idx) in item.actions.ReadOnly" :key="idx">
                                            <el-checkbox :value="it.name">{{ it.title }}</el-checkbox>
                                        </div>
                                    </el-checkbox-group>
                                </div>
                                <div v-if="item.actions.DelOnly.length > 0" class="action-bor">
                                    <div class="line-tag tag-red">删除</div>
                                    <el-checkbox-group class="action-group" v-model="item.actions.selected" @change="syncViewToJson">
                                        <div class="row" v-for="(it, idx) in item.actions.DelOnly" :key="idx">
                                            <el-checkbox :value="it.name">{{ it.title }}</el-checkbox>
                                        </div>
                                    </el-checkbox-group>
                                </div>
                                <div v-if="item.actions.ReadWrite.length > 0" class="action-bor">
                                    <div class="line-tag tag-orange">可写</div>
                                    <el-checkbox-group class="action-group" v-model="item.actions.selected" @change="syncViewToJson">
                                        <div class="row" v-for="(it, idx) in item.actions.ReadWrite" :key="idx">
                                            <el-checkbox :value="it.name">{{ it.title }}</el-checkbox>
                                        </div>
                                    </el-checkbox-group>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
            <div v-if="pzst === 'json'" class="json-editor-wrap">
                <el-input v-model="jsonPermit" type="textarea" :rows="16" resize="vertical" spellcheck="false" @input="onJsonInput" />
            </div>
        </el-form-item>
        <el-form-item label="策略描述">
            <el-input v-model="policyForm.description" type="textarea" maxlength="60" show-word-limit placeholder="请输入策略描述" />
        </el-form-item>
    </el-form>
</template>

<script>
import SvgIcon from "../../components/SvgIcon/SvgIcon.vue";
import { msg } from "../../utils/message.js";
import { withDelay } from "../../utils/common.js";
import { deepClone } from "../../utils/deepClone.js";
import { SelectService, SelectActions } from "../../api/index.js";

export default {
    name: "PolicyForm",
    components: { SvgIcon },
    props: {
        title: { type: String, default: "策略配置" },
        initialData: {
            type: Object,
            default: () => ({ name: "", description: "", statementList: null }),
        },
        showOperationButtons: { type: Boolean, default: true },
        minStatementCount: { type: Number, default: 1 },
        maxStatementCount: { type: Number, default: 10 },
        // 默认是否展开策略组（新建页传 true，编辑页不传为 false）
        defaultExpand: { type: Boolean, default: false },
    },
    data() {
        return {
            pzst: "stms",
            initFromData: { service: [] },
            policyForm: { name: "", description: "" },
            statementList: [],
            formRules: {
                name: [
                    { required: true, message: "请输入策略名称", trigger: "blur" },
                    { min: 2, max: 64, message: "长度为2到64个字符", trigger: ["blur", "change"] },
                ],
            },
            jsonPermit: "",
            serviceSnapshot: [],
            isSyncingFromJson: false,
            jsonSyncTimer: null,
            jsonParsedStatement: null,
        };
    },
    computed: {
        actionPrefixConsistent() {
            const list = this.pzst === "json" ? this.jsonParsedStatement : this.statementList;
            if (!Array.isArray(list)) return true;
            for (const item of list) {
                const actions = this.pzst === "json" ? item.Action || [] : item.actions?.selected || [];
                const prefixes = new Set();
                for (const act of actions) {
                    const prefix = (act || "").split(":")[0];
                    if (prefix) prefixes.add(prefix.toLowerCase());
                }
                if (prefixes.size > 1) return false;
            }
            return true;
        },
        segmentedOptions() {
            return [
                { label: "视图模式", value: "stms", disabled: !this.actionPrefixConsistent },
                { label: "JSON模式", value: "json" },
            ];
        },
    },
    watch: {
        initialData: {
            immediate: true,
            deep: true,
            handler(val) {
                if (val && Object.keys(val).length > 0) {
                    this.setFormData(val);
                }
            },
        },
        statementList: {
            deep: true,
            handler(list) {
                list.forEach((item, index) => {
                    if (item.service) {
                        const hasNoActions = !item.actions.ListOnly && !item.actions.ReadOnly && !item.actions.DelOnly && !item.actions.ReadWrite;
                        if (hasNoActions) {
                            this.loadSelectActions(index, item.service);
                        }
                    }
                });
                this.syncViewToJson();
            },
        },
    },
    beforeUnmount() {
        clearTimeout(this.jsonSyncTimer);
    },
    methods: {
        // 视图 → JSON（同步期间跳过，避免覆盖用户输入）
        syncViewToJson() {
            if (this.isSyncingFromJson) return;
            this.serviceSnapshot = this.statementList.map((item) => item.service || "");
            const data = {
                Version: "1.0",
                Statement: this.statementList.map((item) => ({
                    Effect: item.effect,
                    Action: item.actions.selected || [],
                })),
            };
            this.jsonPermit = JSON.stringify(data, null, 4);
            this.jsonParsedStatement = data.Statement;
        },

        // JSON 输入事件：实时解析（仅用于前缀判断），防抖后同步到视图
        onJsonInput() {
            this.refreshJsonParsedStatement();
            clearTimeout(this.jsonSyncTimer);
            this.jsonSyncTimer = setTimeout(() => {
                this.syncJsonToView();
            }, 500);
        },

        // 解析当前 jsonPermit，更新 jsonParsedStatement
        refreshJsonParsedStatement() {
            try {
                const json = JSON.parse(this.jsonPermit);
                if (json && Array.isArray(json.Statement)) {
                    this.jsonParsedStatement = json.Statement;
                } else {
                    this.jsonParsedStatement = null;
                }
            } catch {
                if (this.jsonParsedStatement === undefined) {
                    this.jsonParsedStatement = null;
                }
            }
        },

        resolveServiceByActions(actions) {
            if (!Array.isArray(actions) || !actions.length) return "";
            const prefix = (actions[0] || "").split(":")[0] || "";
            if (!prefix) return "";
            const srv = (this.initFromData.service || []).find((s) => s.name && s.name.toLowerCase() === prefix.toLowerCase());
            return srv ? srv.id : "";
        },

        // JSON → 视图（静默失败，同步期间禁止反向回写）
        // 切换回视图后所有策略组默认折叠（isOpen: false）
        async syncJsonToView() {
            if (!this.jsonPermit) return;
            let json;
            try {
                json = JSON.parse(this.jsonPermit);
            } catch {
                return;
            }
            if (!json.Statement || !Array.isArray(json.Statement)) return;

            this.isSyncingFromJson = true;
            try {
                const newList = json.Statement.map((stmt, idx) => {
                    let serviceId = this.resolveServiceByActions(stmt.Action);
                    if (!serviceId) serviceId = this.serviceSnapshot[idx] || "";
                    return {
                        isOpen: false, // 切到视图后全部不展开
                        plane: "C",
                        effect: stmt.Effect || "Allow",
                        service: serviceId,
                        DisplayTips1: !serviceId,
                        DisplayTips2: false,
                        actions: {
                            selected: stmt.Action || [],
                            ListOnly: [],
                            ReadOnly: [],
                            DelOnly: [],
                            ReadWrite: [],
                        },
                    };
                });
                this.statementList = newList;

                const tasks = [];
                this.statementList.forEach((item, idx) => {
                    if (item.service) tasks.push(this.loadSelectActions(idx, item.service));
                });
                await Promise.allSettled(tasks);
            } finally {
                this.isSyncingFromJson = false;
            }
        },

        // 切换模式时同步（含前缀不一致兜底）
        syncModeChange(val) {
            if (val === "stms") {
                this.refreshJsonParsedStatement();
                if (!this.actionPrefixConsistent) {
                    this.pzst = "json";
                    msg.warning("当前存在 Action 前缀不一致的策略组，无法切换为视图模式，请继续使用 JSON 模式编辑。");
                    return;
                }
                this.syncJsonToView();
            } else {
                this.isSyncingFromJson = false;
                this.syncViewToJson();
            }
        },

        getFormData() {
            const Statement = this.statementList.map((item) => ({
                Action: item.actions.selected,
                Effect: item.effect,
            }));
            return {
                name: this.policyForm.name,
                description: this.policyForm.description,
                permit: { Version: "1.0", Statement },
                raw: {
                    statementList: deepClone(this.statementList),
                    policyForm: deepClone(this.policyForm),
                },
            };
        },

        setFormData(data) {
            if (data.name) this.policyForm.name = data.name;
            if (data.description) this.policyForm.description = data.description;
            if (data.statementList && Array.isArray(data.statementList)) {
                this.statementList = deepClone(data.statementList);
            } else if (data.permit?.Statement) {
                this.statementList = data.permit.Statement.map((stmt, idx) => {
                    let serviceId = stmt.Service || this.resolveServiceByActions(stmt.Action) || this.serviceSnapshot[idx] || "";
                    return {
                        isOpen: false, // 回显也不展开
                        plane: "C",
                        effect: stmt.Effect || "Allow",
                        service: serviceId,
                        DisplayTips1: !serviceId,
                        DisplayTips2: false,
                        actions: {
                            selected: stmt.Action || [],
                            ListOnly: [],
                            ReadOnly: [],
                            DelOnly: [],
                            ReadWrite: [],
                        },
                    };
                });
                this.statementList.forEach((item, idx) => {
                    if (item.service) this.loadSelectActions(idx, item.service);
                });
            }
            this.syncViewToJson();
        },

        async validate() {
            try {
                await this.$refs.policyFormRef.validate();
                return true;
            } catch {
                return false;
            }
        },

        resetForm() {
            this.policyForm = { name: "", description: "" };
            this.initDefaultStatementList();
            this.$refs.policyFormRef?.clearValidate();
        },

        // 默认策略组：新建页 defaultExpand=true 时展开，否则折叠
        initDefaultStatementList() {
            this.statementList = [
                {
                    isOpen: this.defaultExpand,
                    plane: "A",
                    effect: "Allow",
                    service: "",
                    DisplayTips1: true,
                    DisplayTips2: false,
                    actions: { selected: [], ListOnly: [], ReadOnly: [], DelOnly: [], ReadWrite: [] },
                },
            ];
            this.syncViewToJson();
        },

        switchTab(index, plane) {
            this.statementList[index].plane = plane;
        },
        switchTabAuto(index, plane) {
            this.switchTab(index, plane);
        },
        getServiceLabel(serviceId) {
            if (!serviceId) return "服务";
            const item = this.initFromData.service.find((s) => s.id === serviceId);
            return item ? item.title : "服务";
        },

        async loadSelectService() {
            try {
                const res = await withDelay(() => SelectService());
                this.initFromData.service = res.payload?.items || [];
                if (this.statementList.some((item) => !item.service)) {
                    this.statementList.forEach((item, idx) => {
                        if (!item.service) {
                            const sid = this.resolveServiceByActions(item.actions.selected);
                            if (sid) {
                                item.service = sid;
                                item.DisplayTips1 = false;
                                this.loadSelectActions(idx, sid);
                            }
                        }
                    });
                }
            } catch (err) {
                msg.error(err?.message);
            }
        },

        async loadSelectActions(index, sid) {
            try {
                const res = await withDelay(() => SelectActions({ sid }));
                const items = res.payload?.items || [];
                const group = { selected: [], ListOnly: [], ReadOnly: [], DelOnly: [], ReadWrite: [] };
                items.forEach((it) => {
                    const g = it.actionInfo?.group;
                    const obj = { name: it.actionInfo?.name, title: it.actionInfo?.title };
                    if (group[g]) group[g].push(obj);
                });
                const oldSelected = this.statementList[index].actions.selected || [];
                group.selected = oldSelected.filter((selected) => items.some((it) => it.actionInfo?.name === selected));
                this.statementList[index].actions = group;
                this.statementList[index].DisplayTips2 = items.length === 0;
                this.syncViewToJson();
            } catch (err) {
                msg.error(err?.message);
            }
        },

        handleSelectService(index, value) {
            if (!value) return;
            const item = this.statementList[index];
            item.service = value;
            item.DisplayTips1 = false;
            item.actions.selected = [];
            this.loadSelectActions(index, value);
            this.switchTab(index, "C");
        },

        handleClone(index) {
            if (this.statementList.length >= this.maxStatementCount) {
                msg.warning(`最多支持 ${this.maxStatementCount} 组策略`);
                return;
            }
            const copy = deepClone(this.statementList[index]);
            copy.plane = "A";
            copy.isOpen = this.defaultExpand; // 按页面默认决定复制后是否展开
            copy.service = "";
            copy.DisplayTips1 = true;
            copy.actions = { selected: [], ListOnly: [], ReadOnly: [], DelOnly: [], ReadWrite: [] };
            this.statementList.push(copy);
        },

        handleDelete(index) {
            if (this.statementList.length <= this.minStatementCount) {
                msg.warning(`至少保留 ${this.minStatementCount} 组策略`);
                return;
            }
            this.statementList.splice(index, 1);
        },
    },
    created() {
        this.loadSelectService();
        if (this.initialData?.statementList) {
            this.statementList = deepClone(this.initialData.statementList);
        } else if (this.initialData?.permit?.Statement) {
            this.setFormData(this.initialData);
        } else {
            this.initDefaultStatementList();
        }
    },
};
</script>
