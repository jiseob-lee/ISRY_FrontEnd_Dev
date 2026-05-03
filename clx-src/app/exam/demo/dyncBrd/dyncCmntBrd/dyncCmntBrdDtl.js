/************************************************
 * @파일명 : dynamicBoardDetail.js
 * @프로그램명 :
 * @작성자 : You Minsang
 * @작성일자: 2021. 12. 21. 오후 4:03:56
 * @수정로그 :
 * [일자, 수정자] 내용
 ************************************************/

//=================================================================================
// [Object Setting]
//=================================================================================

var util = createCommonUtil();

// 게시판, 게시글 시퀀스
var msBrdId = null;
var mnBrdSeq = null;
var mbAdmin = false;
var msBrdDtlType = "READ";

/**@type cpr.data.DataSet*/
var moDsCmnList = null;

//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록에서 전달한 데이터를 가져와 화면을 구성합니다.
 * @param {Object} poInfo 데이터 정보
 */
function setMasterData(poDataInfo) {

    var voDmParam = app.lookup("dmParam");
    var voDmColDataParam = app.lookup("dmColData");
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsBrdDtlCmntList = app.lookup("dsBoardDtlCmntList");
    var voDsBrdColDataList = app.lookup("dsBoardDtlColDataList");

    var vsType = poDataInfo["type"];

    // 첨부파일 목록을 제거합니다.
    app.lookup("cmnMultifileupload").removeAllFiles();

    // 댓글입력항목 초기화
    app.lookup("cmnAutoTxaCmt").value = "";

    if (vsType == "CREATE") { // 신규
        // 데이터 초기화
        if (voDsBrdDtlList.getRowCount() > 0) voDsBrdDtlList.clearData();
        if (voDsBrdDtlCmntList.getRowCount() > 0) voDsBrdDtlCmntList.clearData();
        if (voDsBrdColDataList.getRowCount() > 0) voDsBrdColDataList.clearData();

        // 추가 데이터 컬럼 초기화
        mnBrdSeq = null;
        app.lookup("dmColData").reset();

        // 신규 생성여부(재조회시 조회수 카운트 제어용)
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "Y");

        var vsRlsType = util.DataMap.getValue(app, "dmBoardInfo", "BBSCTT_RLS_TYPE_NM");
        var vsRlsYn = "Y";

        if (vsRlsType == "3") { // 공개,비밀글 설정가능 (1 : 공개, 2: 설정, 3 : 비공개)
            vsRlsYn = "N";
        }

        // 신규 데이터 삽입
        var voRowData = {
            NTABRD_ESNTAL_NO: msBrdId,
            BBSCTT_ESNTAL_NO: "",
            RLS_YN: vsRlsYn,
            NTC_MATTER_YN: "N",
            FRST_RGTR_ID: util.DataMap.getValue(app, "dmUserInfo", "USER_ID"),
            FRST_RGTR_NM: util.DataMap.getValue(app, "dmUserInfo", "USER_NM"),
            FRST_REG_DT: moment().format("YYYYMMDDHHmmss"),
            RDCNT_NOCS: 0
        }

        voDsBrdDtlList.addRowData(voRowData);

        setBoardDtlCrud("CREATE");

    } else if (vsType == "READ") { //조회
        // 기본 게시글 번호 멤버변수 등록
        mnBrdSeq = poDataInfo["BBSCTT_ESNTAL_NO"];

        voDmParam.setValue("BBSCTT_ESNTAL_NO", mnBrdSeq);
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "N");

        // 목록 화면에서 재조회시 기존 선택한 로우를 선택하기 위한 셋팅
        setDsFindRowKey(mnBrdSeq);

        // 게시글 리스트, 게시글 추가 컬럼 데이터 조회
        doList();
    }
}
exports.setMasterData = setMasterData;

/**
 * 목록 화면에서 재조회시 기존 선택한 로우를 재선택하기 위한 셋팅
 * 목록 리스트와 상세 저장 리스트를 구분지어 사용하기 때문에 옵션으로 적용하는 _findRowCondition 직접적용
 * @param {Number} pnBrdSeq 게시글 번호 key
 */
function setDsFindRowKey(pnBrdSeq) {
    var host = app.getHostAppInstance();
    var hostBrdList = host.lookup("dsBoardList");

    hostBrdList._findRowCondition = "BBSCTT_ESNTAL_NO == '" + pnBrdSeq + "'";
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {

    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {

            // 게시글 추가컬럼 데이터를 셋팅합니다.
            setAddColData();

            // 댓글 영역을 구성합니다.
            setCmntList();

            //첨부 파일 조회
            app.lookup("cmnMultifileupload").getFiles();

            setBoardDtlCrud("READ");

            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }
        }
    });
}

/**
 * 조회된 댓글 목록을 화면에 구성합니다.
 */
function setCmntList() {

    var vcGrpCmtList = app.lookup("grpCmntList");
    var voBrdDtlCmntList = app.lookup("dsBoardDtlCmntList");
    var vnRowCnt = voBrdDtlCmntList.getRowCount();

    // 타이틀을 제외한 댓글항목 초기화
    vcGrpCmtList.getChildren().forEach(function(ctrl) {
        if (ctrl.type != "udc.com.comFormTitle") {
            vcGrpCmtList.removeChild(ctrl, true);
        }
    });

    if (vnRowCnt == 0) { // 댓글이 없을 경우

        var vcOptNonCmt = new cpr.controls.Output("optNonCmt");
        vcOptNonCmt.value = "작성된 댓글이 없습니다.";
        vcOptNonCmt.style.css({
            "text-align": "center"
        });
        vcGrpCmtList.addChild(vcOptNonCmt, {
            "width": "100px",
            "height": "25px"
        });

    } else {

        for (var i = 0; i < vnRowCnt; i++) {
            var voRowData = voBrdDtlCmntList.getRow(i);
            var vcGrpCmnt = createGrpCmnt(voRowData, i);

            vcGrpCmtList.addChild(vcGrpCmnt, {
                "autoSize": "height",
                "width": "1260px",
                "height": "80px",
                "minHeight": 80
            });
        }
    }
}

/**
 * 댓글 하나에 대한 그룹을 생성합니다.
 * @param {cpr.data.IDataRow} poRowData
 * @param {Number} pnIdx
 */
function createGrpCmnt(poRowData, pnIdx) {

    // 현재 로그인된 사용자 ID
    var vsUserId = util.DataMap.getValue(app, "dmUserInfo", "USER_ID");
    var vsWriterId = poRowData.getValue("FRST_RGTR_ID");

    // TODO 댓글 권한 처리
    var vbCmntAuth;
    var vaColumns;

    // 로그인 사용자와 작성자 아이디가 동일시 수정 권한부여
    if (vsUserId === vsWriterId) {
        vbCmntAuth = true;
        vaColumns = ["100px", "1fr", "80px"];
    } else {
        vbCmntAuth = false;
        vaColumns = ["100px", "1fr"];
    }

    // 댓글 템플릿 작성자 출력항목 설정
    var vsCmntTmptSeCd = util.DataMap.getValue(app, "dmBoardInfo", "CMNT_INDCT_PRVSON_NM");
    var vsCmntWriterInfo = "";

    var vsWriterNm = poRowData.getValue("FRST_RGTR_NM");
    var vsRegDt = poRowData.getValue("FRST_REG_DT");

    var vsDay = vsRegDt.substr(0, 4) + "-" + vsRegDt.substr(4, 2) + "-" + vsRegDt.substr(6, 2);
    var vsTime = vsRegDt.substr(8, 2) + ":" + vsRegDt.substr(10, 2) + ":" + vsRegDt.substr(12, 2);

    if (vsCmntTmptSeCd == 1) {
        vsCmntWriterInfo = vsWriterNm + "\r\n" + vsDay;
    } else if (vsCmntTmptSeCd == 2) {
        vsCmntWriterInfo = vsWriterNm;
    } else if (vsCmntTmptSeCd == 3) {
        vsCmntWriterInfo = vsDay;
    } else if (vsCmntTmptSeCd == 4) {
        vsCmntWriterInfo = vsDay + "\r\n" + vsTime;
    } else {
        vsCmntWriterInfo = vsWriterNm + "\r\n" + vsDay + "\r\n" + vsTime;
    }

    var vcGrpCmnList = new cpr.controls.Container("grpCmntList" + pnIdx);
    vcGrpCmnList.style.addClass("form-box-cmnt");
    vcGrpCmnList.readOnly = true;
    // Layout
    var voFormLayout = new cpr.controls.layouts.FormLayout();
    voFormLayout.scrollable = false;
    voFormLayout.setColumns(vaColumns);
    voFormLayout.setColumnAutoSizing(0, true);
    voFormLayout.setRows(["80px"]);
    voFormLayout.setRowAutoSizing(0, true);
    vcGrpCmnList.setLayout(voFormLayout);
    (function(container) {
        var vcOptWriterInfo = new cpr.controls.Output("optWriterInfo");
        vcOptWriterInfo.value = vsCmntWriterInfo;
        vcOptWriterInfo.style.setClasses(["label"]);
        container.addChild(vcOptWriterInfo, {
            "colIndex": 0,
            "rowIndex": 0,
            "topSpacing": 5,
            "bottomSpacing": 5
        });
        var vcCmnAutoTxaCmnt = new udc.cmn.cmnAutoHeightTextArea("cmnAutoTxaCmnt");
        vcCmnAutoTxaCmnt.value = poRowData.getValue("CMNT_CN");
        container.addChild(vcCmnAutoTxaCmnt, {
            "colIndex": 1,
            "rowIndex": 0
        });

        if (vbCmntAuth) { // 수정 권한존재시 표시
            var vcGrpCmntBtns = new cpr.controls.Container("grpCmntBtns");
            // Layout
            var voFormLayout2 = new cpr.controls.layouts.FormLayout();
            voFormLayout2.scrollable = false;
            voFormLayout2.setColumns(["1fr"]);
            voFormLayout2.setRows(["1fr", "25px", "25px", "25px", "1fr"]);
            voFormLayout2.setRowVisible(3, false);
            vcGrpCmntBtns.setLayout(voFormLayout2);
            (function(container) {
                var vcBtnCmnuUpdate = new cpr.controls.Button("btnCmntUpdate");
                vcBtnCmnuUpdate.value = "수정";
                vcBtnCmnuUpdate.userData("type", "update");
                vcBtnCmnuUpdate.userData("cmntNo", poRowData.getValue("CMNT_ESNTAL_NO"));
                vcBtnCmnuUpdate.style.setClasses(["btn-primary"]);
                vcBtnCmnuUpdate.addEventListener("click", onBtnCmntClick);

                container.addChild(vcBtnCmnuUpdate, {
                    "colIndex": 0,
                    "rowIndex": 1,
                    "horizontalAlign": "center",
                    "width": 60
                });

                var vcBtnCmntDelete = new cpr.controls.Button("btnCmntDelete");
                vcBtnCmntDelete.value = "삭제";
                vcBtnCmntDelete.userData("type", "delete");
                vcBtnCmntDelete.userData("cmntNo", poRowData.getValue("CMNT_ESNTAL_NO"));
                vcBtnCmntDelete.style.setClasses(["btn-gray"]);
                vcBtnCmntDelete.addEventListener("click", onBtnCmntClick);

                container.addChild(vcBtnCmntDelete, {
                    "colIndex": 0,
                    "rowIndex": 2,
                    "horizontalAlign": "center",
                    "width": 60
                });

                var vcBtnCmntSave = new cpr.controls.Button("btnCmntSave");
                vcBtnCmntSave.value = "저장";
                vcBtnCmntSave.userData("type", "save");
                vcBtnCmntSave.userData("cmntNo", poRowData.getValue("CMNT_ESNTAL_NO"));
                vcBtnCmntSave.style.setClasses(["btn-primary"]);
                vcBtnCmntSave.addEventListener("click", onBtnCmntClick);

                container.addChild(vcBtnCmntSave, {
                    "colIndex": 0,
                    "rowIndex": 3,
                    "horizontalAlign": "center",
                    "width": 60
                });

            })(vcGrpCmntBtns);
            container.addChild(vcGrpCmntBtns, {
                "colIndex": 2,
                "rowIndex": 0
            });
        }

    })(vcGrpCmnList);

    return vcGrpCmnList;
}

/**
 * 댓글의 수정버튼 클릭시 발생 이벤트
 */
function onBtnCmntClick( /*cpr.events.CMouseEvent*/ e) {
    /**@type cpr.controls.Button*/
    var vcBtnCmnt = e.control;
    var vnCmntNo = vcBtnCmnt.userData("cmntNo");
    var vsType = vcBtnCmnt.userData("type");

    var voDsBrdDtlCmntList = app.lookup("dsBoardDtlCmntList");
    var vcGrpBtnCmnt = vcBtnCmnt.getParent(); // 버튼영역 그룹
    var vcGrpCmnt = vcGrpBtnCmnt.getParent(); // 댓글 영역 그룹

    var vcTxaCmnt = null;

    vcGrpCmnt.getChildren().forEach(function(ctrl) {
        if (ctrl instanceof udc.cmn.cmnAutoHeightTextArea) {
            vcTxaCmnt = ctrl;
        }
    });

    if (vsType == "update") { // 수정버튼
        vcGrpCmnt.readOnly = false;

        // 수정, 삭제버튼 숨김 저장버튼 활성화(저장, 삭제 동작시 재구성하기 때문에 초기화하지 않는다)
        vcGrpBtnCmnt.getLayout().setRowVisible(1, false);
        vcGrpBtnCmnt.getLayout().setRowVisible(2, false);
        vcGrpBtnCmnt.getLayout().setRowVisible(3, true);

        // 텍스트 에리어 포커스
        vcTxaCmnt.focus();

    } else { // 저장, 삭제 버튼
        var vnTargetIdx = voDsBrdDtlCmntList.findFirstRow("CMNT_ESNTAL_NO == '" + vnCmntNo + "'").getIndex();

        if (vsType == "delete") {
            util.Msg.confirm(app, "CRM-M016", "댓글", function() {
                voDsBrdDtlCmntList.deleteRow(vnTargetIdx);

                doCmntSave();
            });

        } else if (vsType = "save") {
            var newTextVal = vcTxaCmnt.value;
            voDsBrdDtlCmntList.setValue(vnTargetIdx, "CMNT_CN", newTextVal);
            // 댓글 저장 서브미션 호출
            doCmntSave();
        }
    }
}

/**
 * 게시글 추가 컬럼 데이터를 입력합니다.
 */
function setAddColData() {

    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var voDmColDataParam = app.lookup("dmColData");

    voDmColDataParam.reset();

    var vnRowCnt = voDsBrdDtlColDataList.getRowCount();

    for (var i = 0; i < vnRowCnt; i++) {
        var vsColId = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_ESNTAL_ID");

        if (!ValueUtil.isNull(vsColId)) {
            var vsColVal = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_CN");

            if (!ValueUtil.isNull(voDmColDataParam.getHeader(vsColId))) {
                voDmColDataParam.setValue(vsColId, vsColVal);
                // origin 값 셋팅
                voDmColDataParam.getHeader(vsColId).userAttr("originVal", vsColVal);
            }
        }
    }

    voDsBrdDtlColDataList.setRowStateRanged(cpr.data.tabledata.RowState.UNCHANGED);

    util.Control.redraw(app, "grpBoardDtl");
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {

    //조회 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {

            // 저장후 게시글 번호 key값 셋팅
            var voSubSave = app.lookup("subSave");
            mnBrdSeq = voSubSave.getMetadata("BBSCTT_ESNTAL_NO");

            if (!ValueUtil.isNull(mnBrdSeq)) {
                util.DataMap.setValue(app, "dmParam", "BBSCTT_ESNTAL_NO", mnBrdSeq);

                // 목록 리스트와 저장 리스트를 구분지어 사용하기 때문에 옵션으로 적용하는 _findRowCondition 직접적용
                setDsFindRowKey(mnBrdSeq);
            }

            doList("save");
        }
    });
}

/**
 * 댓글 저장 서브미션
 */
function doCmntSave(pbInsertYn) {

    util.Submit.send(app, "subCmntSave", function(pbSuccess) {
        if (pbSuccess) {
            if (pbInsertYn == true) {
                app.lookup("cmnAutoTxaCmt").value = "";
            }
            doList("save");
        }
    });
}

/**
 * 게시글 상세 CRUD 권한 처리
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setBoardDtlCrud(psType) {

    var vcGrpBoradDtl = app.lookup("grpBoardDtl");
    var vcGrpCont = app.lookup("grpCont");
    var vcEditer = app.lookup("cmnHtmlEditor");

    var vsWriterId = app.lookup("dsBoardDtlList").getValue(0, "FRST_RGTR_ID");
    var vbUpdateAuth = false;

    // TODO 수정 권한 처리
    if (mbAdmin || vsWriterId == util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
        vbUpdateAuth = true;
    }

    if (psType == "READ") {

        util.Control.setReadOnly(app, true, "grpBoardDtl");

        // 글 설정 항목 visible 처리
        vcGrpBoradDtl.getLayout().setRowVisible(1, false);

        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);

        if (vbUpdateAuth) { // 수정 권한 존재시
            util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnList"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, true, ["btnList"]);
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnSave", "btnRestore"]);
        }

        // 댓글 입력란 visible = true 처리
        util.Control.setVisible(app, true, "grpCmnt");

        msBrdDtlType = "READ";

    } else {

        /* 중요공지 표시 여부*/
        var vsImprtnYn = util.DataMap.getValue(app, "dmBoardInfo", "IMPRTN_NTC_YN");
        var vsRlsType = util.DataMap.getValue(app, "dmBoardInfo", "BBSCTT_RLS_TYPE_NM");

        if (vsImprtnYn == "Y" && mbAdmin) {
            app.lookup("cbxNctYn").visible = true;
        }

        if (vsRlsType == "2") { // 공개,비밀글 설정가능 (1 : 공개, 3 : 비공개)
            app.lookup("cbxRlsYn").visible = true;
        }

        // 중요공지, 비밀글 모두 사용안하면 글성정 항목 visible 처리
        if (!app.lookup("cbxNctYn").visible && !app.lookup("cbxRlsYn").visible) {
            vcGrpBoradDtl.getLayout().setRowVisible(1, false);
        } else {
            vcGrpBoradDtl.getLayout().setRowVisible(1, true);
        }

        util.Control.setReadOnly(app, false, "grpBoardDtl");

        // html스니펫, 에디터 전환
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);

        if (psType == "UPDATE") {
            var vsSeltContVal = util.DataSet.getValue(app, "dsBoardDtlList", 0, "BBSCTT_CN");

            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });

            // 댓글 입력란 visible = true 처리
            util.Control.setVisible(app, true, "grpCmnt");

            msBrdDtlType = "UPDATE";

        } else if (psType == "CREATE") {
            util.Control.setVisible(app, "false", "btnList");

            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue("");
            });

            // 댓글 입력란 visible = false 처리
            util.Control.setVisible(app, false, "grpCmnt");

            msBrdDtlType = "CREATE";

        }

        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnDelete", "btnUpdate"]);
    }
}

/**
 * 상세화면을 구성합니다.
 * @param {cpr.data.DataSet} poDataSet
 */
function drawBoardDtl(poDataSet) {

    var vcGrpDtl = app.lookup("grpBoardDtl");
    var voDsBrdColList = poDataSet;
    var vaDsBrdColDatas = voDsBrdColList.getRowDataRanged();

    if (voDsBrdColList.getRowCount() != 0) {
        /* 상세목록  프리폼 그리기 */
        var vaRowIdx = [];

        vaDsBrdColDatas.forEach(function(rowData) {
            var voColConst = JSON.parse(rowData["COL_PLACEM_INFO_CN"]);
            var vnRowIdx = voColConst["rowIndex"];
            vaRowIdx.push(vnRowIdx);
        });

        var maxRowIdx = vaRowIdx.reduce(function(a, b) {
            return Math.max(a, b);
        });

        for (var i = maxRowIdx; i > 1; i--) {
            var vnColCnt = vaRowIdx.filter(function(each) {
                return each == i;
            }).length;

            addFreeFormRow(vnColCnt);
        }

        /* 내용, 첨부파일 autoSize 적용 */
        var vnRowCnt = vcGrpDtl.getLayout().getRows().length;

        for (var i = 0; i < vnRowCnt; i++) {
            if (i >= vnRowCnt - 2) {
                vcGrpDtl.getLayout().setRowAutoSizing(i, true);
            } else {
                vcGrpDtl.getLayout().setRowAutoSizing(i, false);
            }
        }

        /* 상세 컨트롤 삽입 */
        vaDsBrdColDatas.forEach(function(rowData) {
            createBoardCtrl(rowData);
        });
    }

    /* 조회수 표시 여부*/
    var vsRdcntYn = util.DataMap.getValue(app, "dmBoardInfo", "RDCNT_INDCT_YN");
    if (vsRdcntYn == "Y") {
        showRdcntIndct();
    }

    /* 댓글 입력가능 글자수 적용*/
    var vnMaxTextCnt = util.DataMap.getValue(app, "dmBoardInfo", "CMNT_LMT_CHARAC_CNT");
    app.lookup("optCmntInfo").value = vnMaxTextCnt + "자 이내로 입력하세요";
    app.lookup("cmnAutoTxaCmt").maxLength = Number(vnMaxTextCnt) * 3;

}

/**
 * 게시판 상세 컨텐츠 컨트롤 생성
 * @param {Object} poParams param
 * @return {Object} 생성된 컨트롤 및 constraint
 */
function createBoardCtrl(poParams) {

    var vcGrpDtl = app.lookup("grpBoardDtl");
    var voConst = JSON.parse(poParams["COL_PLACEM_INFO_CN"]);

    var vnRowIdx = voConst["rowIndex"];
    var vnColIdx = voConst["colIndex"];
    var vsColId = poParams["NTABRD_COL_ESNTAL_ID"];

    /* 데이터 맵 바인딩 컬럼 추가*/
    var voDmColDataParam = app.lookup("dmColData");

    // 기본값 존재시 default value 적용
    if (!ValueUtil.isNull(poParams["COL_BASS_VALUE"])) {
        voDmColDataParam.addColumn(new cpr.data.header.DataHeader(vsColId, "string", poParams["COL_BASS_VALUE"]));
    } else {
        voDmColDataParam.addColumn(new cpr.data.header.DataHeader(vsColId, "string"));
    }

    /* Label 컨트롤 생성 */
    var voLabelConst = {
        "colIndex": Number(vnColIdx) - 1,
        "rowIndex": vnRowIdx
    }

    var vcLabelCtrl = new cpr.controls.Output("_optLabel" + vnRowIdx + vnColIdx);
    vcLabelCtrl.value = poParams["NTABRD_COL_NM"];

    /* Type 컨트롤 생성 */
    var vcCtrl = null;
    switch (poParams["NTABRD_COL_TYPE_NM"]) {
        case "COMBO":
            vcCtrl = new cpr.controls.ComboBox();
            break;
        case "LINKCOMBO":
            vcCtrl = new cpr.controls.LinkedComboBox();
            break;
        case "CHECK":
            vcCtrl = new cpr.controls.CheckBox();
            break;
        case "RADIO":
            vcCtrl = new cpr.controls.RadioButton();
            break;
        case "DATE":
            vcCtrl = new cpr.controls.DateInput();
            break;
        default:
            vcCtrl = new cpr.controls.InputBox();
            break;
    }
    vcCtrl.fieldLabel = poParams["NTABRD_COL_NM"];
    vcCtrl.lengthUnit = "utf8";
    vcCtrl.maxLength = 2000;
    vcCtrl.bind("value").toDataMap(voDmColDataParam, vsColId);

    // 공통코드 존재시 바인딩
    if (!ValueUtil.isNull(poParams["CMMNS_CD_ID"])) {
        var dsCmnNm = "ds" + poParams["NTABRD_COL_ESNTAL_ID"] + poParams["CMMNS_CD_ID"];

        (function(vcCtrl) {
            vcCtrl.setItemSet(moDsCmnList[dsCmnNm], {
                "label": "CMMNS_CD_VALUE_NM",
                "value": "CMMNS_CD_VALUE"
            });
        })(vcCtrl);
    }

    // 라벨 필수여부 체크
    if (poParams["ESNTL_YN"] == "Y") {
        vcLabelCtrl.style.setClasses(["label", "require"]);
        vcCtrl.userAttr("required", "Y");
    } else {

        if (poParams["NTABRD_COL_TYPE_NM"] == "COMBO") {
            // 추가되는 컨트롤이 콤보박스이고 필수가 아니면 기본으로 전체라벨(빈값) 추가
            vcCtrl.addItem(new cpr.controls.Item("전체", ""));
        }

        vcLabelCtrl.style.setClasses(["label"]);
    }

	// 컨트롤 넓이 체크
    if (poParams["WDTH_MXMM_PLACEM_YN"] == 'N'){
    	voConst["horizontalAlign"] = "left";
    	voConst["width"] = poParams["WDTH_SZ"];
    }

    /* 컨트롤 삽입 */
    vcGrpDtl.addChild(vcLabelCtrl, voLabelConst);
    vcGrpDtl.addChild(vcCtrl, voConst);
    vcGrpDtl.redraw();

}

/**
 * 조회수 표시 여부에 따른 상세설정, 목록설정 적용
 */
function showRdcntIndct() {

    var vcGrpBoardDtl = app.lookup("grpBoardDtl");
    var vcOptWriDtVal = app.lookup("optWriDtVal");

    var voConst = {
        rowIndex: 0,
        colIndex: 5
    };

    // 조회수 표시
    vcGrpBoardDtl.replaceConstraint(vcOptWriDtVal, voConst);

    var vcOptRdCnt = new cpr.controls.Output("optRdCnt");
    vcOptRdCnt.value = "조회수";
    vcOptRdCnt.style.addClass("label");

    var vcOptRdCntVal = new cpr.controls.Output("optRdcntVal");
    vcOptRdCntVal.bind("value").toDataSet(app.lookup("dsBoardDtlList"), "RDCNT_NOCS", 0);
    vcOptRdCntVal.fieldLabel = "조회수";

    vcGrpBoardDtl.addChild(vcOptRdCnt, {
        rowIndex: 0,
        colIndex: 6
    });
    vcGrpBoardDtl.addChild(vcOptRdCntVal, {
        rowIndex: 0,
        colIndex: 7
    });

}

/**
 * 상세설정 목록의 로우를 추가합니다.
 * @param {Number} pnColCnt 컬럼 Count
 */
function addFreeFormRow(pnColCnt) {

    var vcGrpBrdDtl = app.lookup("grpBoardDtl");
    var voGrpBrdLot = vcGrpBrdDtl.getLayout();
    var vaRows = voGrpBrdLot.getRows();
    var vaChildCtrl = vcGrpBrdDtl.getChildren();

    vaRows.unshift("25px");
    voGrpBrdLot.setRows(vaRows);

    // row 추가에 따른 기본 컨트롤 항목이동
    vaChildCtrl.forEach(function(ctrl) {
        var voCons = vcGrpBrdDtl.getConstraint(ctrl);
        if (voCons.rowIndex == 0 || voCons.rowIndex == 1) return;

        voCons.rowIndex += 1;
        vcGrpBrdDtl.replaceConstraint(ctrl, voCons);
    });
}

/**
 * 목록창 전환
 */
function selectMdiItem() {

    var hostApp = app.getHostAppInstance();

    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }

    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
}

/**
 * 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _isModified() {

    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vcFile = app.lookup("cmnMultifileupload");

    var vsContent = vcHtmlEdit.getValue();
    var vsBeforeCont = voDsBrdDtlList.getValue(0, "BBSCTT_CN");

    var vbIsModified = false;

    if (voDsBrdDtlList.isModified()) {
        vbIsModified = true;
    } else if (voDsBrdDtlColDataList.isModified()) {
        vbIsModified = true;
    } else if (vsContent != vsBeforeCont) {
        vbIsModified = true;
    } else if (vcFile.isFileModified()) {
        vbIsModified = true;
    }

    return vbIsModified;
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {

    // 로그인 사용자 정보
    var voUserInfo = util.Auth.getUserInfo(app).getDatas();
    app.lookup("dmUserInfo").build(voUserInfo);

    // TODO 관리자 권한(임시 테스트를 위해 역할 구분 코드 활용, 1: 총괄관리자, 2 : 관리자, 3 : 사용자)
    var vsGroupAuthrtSeCd = voUserInfo["GROUP_AUTHRT_SE_CD"].substr(1, 2);

    // 선택삭제 권한 부여(동일한 조건이지만 추 후 필요를 고려해 구분)
    if (vsGroupAuthrtSeCd == "00" || vsGroupAuthrtSeCd == "10" || vsGroupAuthrtSeCd == "20") { // 총괄 관리자
        mbAdmin = true;
    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {

}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick( /* cpr.events.CMouseEvent */ e) {

    if (msBrdDtlType == "READ") {
        selectMdiItem();
    } else {
        // 목록전환시 유효성 처리
        if (_isModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }
    }
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick( /* cpr.events.CMouseEvent */ e) {

    util.Msg.confirm(app, "CRM-M002", null, function() {
        var hostApp = app.getHostAppInstance();
        var voDsBrdDtlList = app.lookup("dsBoardDtlList");
        var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");

        // 기본 게시글 삭제
        voDsBrdDtlList.deleteRow(0);

        // 추가컬럼 데이터 삭제
        for (var i = 0; i < voDsBrdDtlColDataList.getRowCount(); i++) {
            voDsBrdDtlColDataList.deleteRow(i);
        }

        // 저장
        doSave();

        selectMdiItem();
    });
}

/*
 * "저장" 버튼(btnUpdAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {

    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vcfld = app.lookup("cmnMultifileupload");
    var vsContent = vcHtmlEdit.getValue();

    util.DataSet.setValue(app, "dsBoardDtlList", 0, "BBSCTT_CN", vsContent);

    if (vsContent.length > 20008) {
        util.Msg.alert(app, "내용은 최대 20,000자 까지 입력 가능합니다.\n (현재 글자수: " + (vsContent.length - 8) + "자)");
        return false;
    }

    // 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return;

    vcfld.send(doSave);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {

    app.getContainer().scrollTo(0, 0);

    setBoardDtlCrud("UPDATE");
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {

    if (e.property == "initValue") {

        // 게시판 기본 정보 구성
        var voDmBrdInfo = app.lookup("dmBoardInfo");
        e.newValue["dmBoardInfo"].copyToDataMap(voDmBrdInfo);

        msBrdId = voDmBrdInfo.getValue("NTABRD_ESNTAL_NO");
        util.DataMap.setValue(app, "dmParam", "NTABRD_ESNTAL_NO", msBrdId);

        // 화면에 동적 공통코드 존재시 구성합니다.
        moDsCmnList = e.newValue["dsCmnList"];

        // 게시판 정보 데이터로 화면을 그립니다.
        if (!ValueUtil.isNull(e.newValue["dsColList"])) {
            drawBoardDtl(e.newValue["dsColList"]);
        }
    }
}

/*
 * 데이터맵에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue
 */
function onDmColDataParamUpdate( /* cpr.events.CDataEvent */ e) {
    /**
     * @type cpr.data.DataMap
     */
    var voDmColDataParam = e.control;
    var vsColNm = e.columnName;
    var vsNewVal = e.currentValue;

    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var vnRow = voDsBrdDtlColDataList.findFirstRow("NTABRD_COL_ESNTAL_ID == '" + vsColNm + "'");

    /* 추가 컬럼 데이터 삽입*/
    if (vnRow) {
        var vnRowIdx = vnRow.getIndex();
        voDsBrdDtlColDataList.setValue(vnRowIdx, "NTABRD_COL_CN", vsNewVal);

    } else {
        var rowData = {
            "NTABRD_ESNTAL_NO": msBrdId,
            "BBSCTT_ESNTAL_NO": mnBrdSeq,
            "NTABRD_COL_ESNTAL_ID": vsColNm,
            "NTABRD_COL_CN": vsNewVal,
            "RETE_ESNTAL_NO": "0"
        }
        voDsBrdDtlColDataList.addRowData(rowData);
    }

}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;

    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var vcCmnMultFileUpload = app.lookup("cmnMultifileupload");

    var vnRowState = voDsBrdDtlList.getRowState(0);

    var vsEditVal = app.lookup("cmnHtmlEditor").getValue();

    if (vnRowState == 2) { // 신규등록
        var vbIsModified = false;

        if (voDsBrdDtlColDataList.isModified()) {
            vbIsModified = true;
        } else if (!ValueUtil.isNull(vsEditVal)) { // 내용 체크
            vbIsModified = true;
        } else if (!ValueUtil.isNull(app.lookup("ipbTitle").value)) { // 제목 체크
            vbIsModified = true;
        }

        if (vbIsModified) {
            // 신규등록 화면에서 취소시 화면전환
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {

                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }

    } else {

        if (_isModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                // 데이터 셋 초기값 전환
                voDsBrdDtlList.revert();
                voDsBrdDtlColDataList.revert();

                var voDmColData = app.lookup("dmColData");

                // 바인딩된 데이터맵 초기화
                voDmColData.getHeaders().forEach(function(dataHdr) {
                    var vsColNm = dataHdr.getName();
                    var vsOriGinVal = dataHdr.userAttr("originVal");
                    voDmColData.setValue(vsColNm, vsOriGinVal);
                });

                vcCmnMultFileUpload.getFiles();

                util.Control.redraw(app, "grpBoardDtl");

                setBoardDtlCrud("READ");
            });
        } else {
            setBoardDtlCrud("READ");
        }

    }
}

/*
 * "답변 등록하기" 버튼(btnComtSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnComtSaveClick(e) {
    var btnComtSave = e.control;

    var vsTxaVal = app.lookup("cmnAutoTxaCmt").value;

    if (ValueUtil.isNull(vsTxaVal)) {
        util.Msg.alert(app, "댓글 내용을 입력하세요.");
        return false;
    }

    var voDsBrdCmntList = app.lookup("dsBoardDtlCmntList");
    var voInsertRowData = {
        NTABRD_ESNTAL_NO: msBrdId,
        BBSCTT_ESNTAL_NO: mnBrdSeq,
        CMNT_ESNTAL_NO: "",
        CMNT_CN: vsTxaVal
    }

    voDsBrdCmntList.addRowData(voInsertRowData);

    doCmntSave(true);
}

/*
 * 체크 박스에서 before-value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onCbxNctYnBeforeValueChange(e) {
    var cbxNctYn = e.control;
    var vcCbxRlsYn = app.lookup("cbxRlsYn");

    if (vcCbxRlsYn.value == "N") {
        util.Msg.alert(app, "비밀글은 중요공지로 설정 할 수 없습니다.");
        e.preventDefault();
    }
}

/*
 * 체크 박스에서 before-value-change 이벤트 발생 시 호출.
 * CheckBox의 value를 변경하여 변경된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 value-change가 발생합니다.
 */
function onCbxRlsYnBeforeValueChange(e) {
    var cbxRlsYn = e.control;
    var vcCbxImprntYn = app.lookup("cbxNctYn");

    if (vcCbxImprntYn.value == "Y") {
        util.Msg.alert(app, "중요공지는 비밀글로 설정 할 수 없습니다.");
        e.preventDefault();
    }
}