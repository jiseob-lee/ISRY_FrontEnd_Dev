/************************************************
 * @파일명 : itgQnaBrdDtl.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 07. 11. 오후 4:03:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 

var util = createCommonUtil();

// 시스템 코드
var msBbscttTypeSeCd = null; // 게시글유형코드
var msTaskwkSeCd = null; // 단위업무코
var mnBrdSeq = null; // 게시글 고유번호

// 게시글 상태
var msBrdDtlType = "READ";
var msAdminType = false; // 관리자 여부
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록에서 전달한 데이터를 가져와 화면을 구성합니다.
 * @param {Object} poInfo 데이터 정보
 */
function setMasterData(poDataInfo) {
    app.lookup("rdb2").clearSelection();
    app.lookup("cmb1").clearSelection();
    
    var voDmParam = app.lookup("dmParam");
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    
    var vsType = poDataInfo["type"];
    //TODO 이승재 - 처음 들어올 때 답글 보이는것 처리.
    util.Control.setVisible(app, true, "grpCmnt");
    
    // 데이터 초기화
    if (voDsBrdDtlList.getRowCount() > 0) voDsBrdDtlList.clearData();
    if (voDsUseTaskSysSeCd.getRowCount() > 0) voDsUseTaskSysSeCd.clearData();
    
    // 첨부파일 목록을 제거합니다.
    app.lookup("cmnMultifileupload").removeAllFiles();
    
    // 상세조회 조건 데이터 삽입
    voDmParam.setValue("strTaskwkSeCd", msTaskwkSeCd);
    voDmParam.setValue("strBbscttTypeSeCd", msBbscttTypeSeCd);
    
    if (vsType == "CREATE") { // 신규
        
        mnBrdSeq = "";
        voDmParam.setValue("strBbscttEsntalNo", mnBrdSeq);
        
        // 신규 생성여부(재조회시 조회수 카운트 제어용)
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "Y");
        
        // 신규등록일경우 답변 항목 숨김처리
        util.Control.setVisible(app, false, "grpCmnt");
        
        // 초기값 셋팅을 위한 업무시스템명 반환
        var voDsTaskSeCd = app.lookup("dsCmbTaskSysSeCd");
        var voFindRow = voDsTaskSeCd.findFirstRow("CMMNS_CD_VALUE == '" + msTaskwkSeCd + "'");
        var vsTaskSeNm = "";
        if (voFindRow) {
            vsTaskSeNm = voDsTaskSeCd.getValue(voFindRow.getIndex(), "CMMNS_CD_VALUE_NM")
        }
        
        // 신규 데이터 삽입
        var voRowData = {
            UNITY_BBSCTT_ESNTAL_NO: "",
            UNITY_BBSCTT_TYPE_SE_CD: msBbscttTypeSeCd,
            OGDP_INST_NO: util.DataMap.getValue(app, "dmUserInfo", "INST_NO"),
            OGDP_INST_NM: util.DataMap.getValue(app, "dmUserInfo", "INST_NM"),
            OGDP_DEPT_CD: util.DataMap.getValue(app, "dmUserInfo", "DEPT_CD"),
            IMPRTN_NTC_YN: "N",
            RLS_YN: "Y",
            CTTPC_ENCPT: util.DataMap.getValue(app, "dmUserInfo", "WRD_TELNO"),
            FRST_RGTR_ID: util.DataMap.getValue(app, "dmUserInfo", "USER_ID"),
            FRST_RGTR_NM: util.DataMap.getValue(app, "dmUserInfo", "USER_NM"),
            FRST_REG_DT: moment().format("YYYYMMDDHHmmss"),
            RDCNT_NOCS: 0,
            CNTN_IP_ADDR: util.DataMap.getValue(app, "dmUserInfo", "L_LOGIN_IP"),
            UNT_TASKWK_SE_NMS: vsTaskSeNm,
            CLLR_REG_YN: 'N'
        }
        voDsBrdDtlList.addRowData(voRowData);
        
        var voTaskSysCdRow = {
            UNITY_BBSCTT_ESNTAL_NO: "",
            UNT_TASKWK_SE_CD: msTaskwkSeCd
        }
        
        voDsUseTaskSysSeCd.addRowData(voTaskSysCdRow);
        
        setBrdDtlBatCrud("CREATE");
        
    } else if (vsType == "READ") { //조회
        // 기본 게시글 번호 멤버변수 등록       
        mnBrdSeq = poDataInfo["BBSCTT_ESNTAL_NO"];
        
        voDmParam.setValue("strBbscttEsntalNo", mnBrdSeq);
        voDmParam.setValue("strCreateYn", "N");
        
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
    
    hostBrdList._findRowCondition = "UNITY_BBSCTT_ESNTAL_NO == '" + pnBrdSeq + "'";
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            // 첨부 파일 조회
            app.lookup("cmnMultifileupload").getFiles();
            app.lookup("cmnMultifileupload2").getFiles();
            
            // 공지 단위시스템 구성
            setTaskwkSeCd();
            
            // 답변 컨텐츠 구성
            setCmntList();
            
            setBrdDtlBatCrud("READ");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }
        }
    });
}

/**
 * 공지 단위시스템 구성
 */
function setTaskwkSeCd() {
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    var vnRowCnt = voDsUseTaskSysSeCd.getRowCount();
    
    if (vnRowCnt == 0) return false;
    
    var vaTaskwkSeNms = [];
    
    for (var i = 0; i < vnRowCnt; i++) {
        var vsTaskwkSeNm = voDsUseTaskSysSeCd.getValue(i, "UNT_TASKWK_SE_NM");
        vaTaskwkSeNms.push(vsTaskwkSeNm);
    }
    
    var vsTaskwkSeNms = vaTaskwkSeNms.toString().replace(/ /g, "");
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    voDsBrdDtlList.setValue(0, "UNT_TASKWK_SE_NMS", vsTaskwkSeNms);
    voDsBrdDtlList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 저장 상태(삭제 후 목록화면으로 넘김)
 */
function doSave(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psStatus == "delete") {
                selectMdiListItem();
                
            } else {
                // 저장후 게시글 번호 key값 셋팅
                var voSubSave = app.lookup("subSave");
                var vnBrdSeq = voSubSave.getMetadata("UNITY_BBSCTT_ESNTAL_NO");
                
                if (ValueUtil.isNull(vnBrdSeq)) { // 파일만 저장할 경우 시퀀스 번호를 받아올 수 없음
                    vnBrdSeq = mnBrdSeq;
                }
                
                util.DataMap.setValue(app, "dmParam", "strBbscttEsntalNo", vnBrdSeq);
                
                // 목록 리스트와 저장 리스트를 구분지어 사용하기 때문에 옵션으로 적용하는 _findRowCondition 직접적용
                setDsFindRowKey(vnBrdSeq);
                
                doList("save");
            }
            
        }
    });
}

/**
 * 게시글 상세 컨트롤 배치 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setBrdDtlBatCrud(psType) {
    
    var vcGrpBoradDtl = app.lookup("grpBoardDtl");
    var vcGrpCont = app.lookup("grpCont");
    var vcEditer = app.lookup("cmnHtmlEditor");
    
    var vsWriterId = app.lookup("dsBoardDtlList").getValue(0, "FRST_RGTR_ID");
    var vbUpdateAuth = false;
    
    // TODO 수정 권한 처리
    if (vsWriterId == util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
        // 본인 게시글일 경우
        vbUpdateAuth = true;
    } else if (msAdminType == "admin" && util.DataSet.getValue(app, "dsBoardDtlList", 0, "UNITY_BBSCTT_CTGRYB_SE_CD") != "006001") {
        // 관리자 권한 && 시스템 업무구분이 아닐경우
        vbUpdateAuth = true;
    } else if (msAdminType == "generalAdmin") {
        // 총괄관리자
        vbUpdateAuth = true;
    }
    
    if (psType == "READ") {
        msBrdDtlType = "READ";
        
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "N");
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        // 조회시 업무구분 enabled 해제 
        util.Control.setEnable(app, true, "ipbCtgrybSeNm");
        
        if (vbUpdateAuth) { // TODO 수정 권한에 따라 버튼 표시
            util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnList"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, true, ["btnList"]);
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnSave", "btnRestore"]);
        }
        
        // 관리자일 경우 답변작성 권한 부여
        if (msAdminType == "generalAdmin" || msAdminType == "admin") {
            util.Control.setVisible(app, true, "grpInsertCmnt");
        } else {
            util.Control.setVisible(app, false, "grpInsertCmnt");
        }
        
    } else {
        
        // TODO 수정 권한 처리
        if (msAdminType == "generalAdmin") {
            
        } else if (msAdminType == "admin") {
            app.lookup("cmbCtgrybSeCd").setFilter("CMMNS_CD_VALUE != 006001"); // 시스템 업무구분 제외
        } else { // 일반 사용자
            app.lookup("cmbCtgrybSeCd").setFilter("CMMNS_CD_VALUE != 006001"); // 시스템 업무구분 제외
        }
        
        // 생성, 수정시 댓글입력창 숨김         
        util.Control.setVisible(app, false, "grpInsertCmnt");
        
        var vsTaskWkCds = util.DataSet.getValue(app, "dsBoardDtlList", 0, "UNT_TASKWK_SE_NMS");
        var vaTaskWkCds = vsTaskWkCds.split(",");
        
        if (vaTaskWkCds.length > 1) {
            var vsCtgrybSeCd = util.DataSet.getValue(app, "dsBoardDtlList", 0, "UNITY_BBSCTT_CTGRYB_SE_CD");
            var vsFindCtgrySeNm = util.DataSet.getFindRowValue(app, "dsCmbCtgrybSeCd", "CMMNS_CD_VALUE == '" + vsCtgrybSeCd + "'", "CMMNS_CD_VALUE_NM");
            setGrpCtgrybSeCd(false, vsFindCtgrySeNm);
        } else {
            setGrpCtgrybSeCd(true);
        }
        
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "Y");
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        // html스니펫, 에디터 전환 
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        
        if (psType == "CREATE") {
            msBrdDtlType = "CREATE";
            
            // 업무구분 첫번째 아이템 선택
            app.lookup("cmbCtgrybSeCd").selectItem(0);
            
            util.Control.setVisible(app, "false", "btnList");
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue("");
            });
            
        } else if (psType == "UPDATE") {
            
            msBrdDtlType = "UPDATE";
            var vsSeltContVal = util.DataSet.getValue(app, "dsBoardDtlList", 0, "UNITY_BBSCTT_CN");
            
            // 렌더링 완료 후 동작(에디터 load 이후)
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(vsSeltContVal);
            });
            msBrdDtlType = "UPDATE";
        }
        
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnDelete", "btnUpdate"]);
    }
    
    util.Control.redraw(app, "grpData");
}

/**
 * 목록창 전환
 */
function selectMdiListItem() {
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    // 답변등록 초기화
    app.lookup("cmnAutoTxaCmt").value = null;
    app.lookup("cmnMultifileupload2").removeAllFiles();
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
}

/**
 * 공지단위시스템 설정에 따른 업무구분 영역을 설정합니다.
 * @param {Boolean} pbEnabled
 * @param {String} psVal
 */
function setGrpCtgrybSeCd(pbEnabled, psVal) {
    if (pbEnabled) {
        app.lookup("ipbCtgrybSeNm").value = "";
        app.lookup("ipbCtgrybSeNm").enabled = true;
        app.lookup("grpCtgrybSeCd").getLayout().setColumnVisible(0, false);
        app.lookup("grpCtgrybSeCd").getLayout().setColumnVisible(1, true);
    } else {
        if (ValueUtil.isNull(psVal)) psVal = "";
        app.lookup("ipbCtgrybSeNm").value = psVal;
        app.lookup("ipbCtgrybSeNm").enabled = false;
        app.lookup("grpCtgrybSeCd").getLayout().setColumnVisible(0, true);
        app.lookup("grpCtgrybSeCd").getLayout().setColumnVisible(1, false);
    }
}

/**
 * 게시글 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _isModified() {
    
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vcFile = app.lookup("cmnMultifileupload");
    
    var vsContent = vcHtmlEdit.getValue();
    var vsBeforeCont = voDsBrdDtlList.getValue(0, "UNITY_BBSCTT_CN");
    
    var vbIsModified = false;
    
    if (voDsBrdDtlList.isModified()) {
        vbIsModified = true;
    } else if (voDsUseTaskSysSeCd.isModified()) {
        vbIsModified = true;
    } else if (vsContent != vsBeforeCont) {
        vbIsModified = true;
    } else if (vcFile.isFileModified()) {
        vbIsModified = true;
    }
    
    return vbIsModified;
}

/**
 * 답변등록 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _cmntRegIsModified() {
    
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    
    var cmb1 = app.lookup("cmb1");
    var rdb2 = app.lookup("rdb2");
    var cmnAutoTxaCmt = app.lookup("cmnAutoTxaCmt");
    var vcFile = app.lookup("cmnMultifileupload2");
    
    var vsContent = cmnAutoTxaCmt.value;
    
    var vbIsModified = false;
    
    if (cmb1.getSelectionFirst()) {
        vbIsModified = true;
    } else if (rdb2.getSelectionFirst()) {
        vbIsModified = true;
    } else if (vsContent) {
        vbIsModified = true;
    } else if (vcFile.isFileModified()) {
        vbIsModified = true;
    }
    
    return vbIsModified;
}

/**
 * 댓글 변경사항을 체크합니다.
 * @param {any} pnCmntNo
 * @param {any} pcFileUpload
 * @param {any} pcTxaCmnt
 * @return {Boolean} 변경유무
 */
function _cmntIsModified(pnCmntNo, pcFileUpload, pcTxaCmnt) {
    
    var voDsBrdCmntList = app.lookup("dsBoardDtlCmntList");
    var vcTextArea = pcTxaCmnt;
    var vcFile = pcFileUpload;
    
    var vnFindIdx = voDsBrdCmntList.findFirstRow("UNITY_CMNT_SN == '" + pnCmntNo + "'").getIndex();
    var vsBeforeCont = voDsBrdCmntList.getValue(vnFindIdx, "UNITY_CMNT_CN");
    
    var vbIsModified = false;
    
    if (vcTextArea.value != vsBeforeCont) {
        vbIsModified = true;
    } else if (vcFile.isFileModified()) {
        vbIsModified = true;
    }
    
    return vbIsModified;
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
        vcOptNonCmt.value = "작성된 답변이 없습니다.";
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
            
            // 답글 항목의 첨부파일 불러오기
            vcGrpCmnt.getChildren().forEach(function(ctrl) {
                if (ctrl instanceof udc.cmn.cmnMultiFileUpload) {
                    ctrl.getFiles();
                }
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
    if (vsUserId === vsWriterId || msAdminType == "generalAdmin" || msAdminType == "admin") {
        vbCmntAuth = true;
        vaColumns = ["100px", "1fr", "80px"];
    } else {
        vbCmntAuth = false;
        vaColumns = ["100px", "1fr"];
    }
    
    // 댓글 템플릿 작성자 출력항목 설정           
    var vsCmntWriterInfo = "";
    
    var vsWriterNm = poRowData.getValue("FRST_RGTR_NM");
    var vsRegDt = poRowData.getValue("FRST_REG_DT");
    var vsWriterTelNo = poRowData.getValue("WRD_TELNO");
    var vsShrtcoPrcs = poRowData.getValue("TASKWK_PRCS_SE_NM");
    var vsTaskwkTaskfo = poRowData.getValue("TASKWK_TASKFO_SE_NM");
    
    var vsDay = vsRegDt.substr(0, 4) + "-" + vsRegDt.substr(4, 2) + "-" + vsRegDt.substr(6, 2);
    var vsTime = vsRegDt.substr(8, 2) + ":" + vsRegDt.substr(10, 2);
    
    vsCmntWriterInfo = vsTaskwkTaskfo + " - " + vsWriterNm + "\r\n(TEL. " + vsWriterTelNo + ")\r\n처리상태 : " + vsShrtcoPrcs + "\r\n" + vsDay + " " + vsTime;
    
    var vcGrpCmnList = new cpr.controls.Container("grpCmntList" + pnIdx);
    vcGrpCmnList.style.addClass("form-box-cmnt");
    vcGrpCmnList.readOnly = true;
    // Layout
    var voFormLayout = new cpr.controls.layouts.FormLayout();
    voFormLayout.scrollable = false;
    voFormLayout.topMargin = "5px";
    voFormLayout.bottomMargin = "5px";
    voFormLayout.setColumns(vaColumns);
    voFormLayout.setColumnAutoSizing(0, true);
    voFormLayout.setRows(["50px", "30px"]);
    voFormLayout.setRowAutoSizing(0, true);
    voFormLayout.setRowAutoSizing(1, true);
    vcGrpCmnList.setLayout(voFormLayout);
    (function(container) {
        var vcOptWriterInfo = new cpr.controls.Output("optWriterInfo");
        vcOptWriterInfo.value = vsCmntWriterInfo;
        vcOptWriterInfo.style.setClasses(["label"]);
        container.addChild(vcOptWriterInfo, {
            "colIndex": 0,
            "rowIndex": 0,
            "colSpan": 1,
            "rowSpan": 2,
            "topSpacing": 5,
            "bottomSpacing": 5
        });
        var vcCmnAutoTxaCmnt = new udc.cmn.cmnAutoHeightTextArea("cmnAutoTxaCmnt");
        vcCmnAutoTxaCmnt.value = poRowData.getValue("UNITY_CMNT_CN");
        container.addChild(vcCmnAutoTxaCmnt, {
            "colIndex": 1,
            "rowIndex": 0
        });
        
        var vcCmnMultFile = new udc.cmn.cmnMultiFileUpload("cmnMultifileUpload1");
        vcCmnMultFile.atfino = poRowData.getValue("ATFINO");
        vcCmnMultFile.showFileBtn = true;
        container.addChild(vcCmnMultFile, {
            "colIndex": 1,
            "rowIndex": 1
        });
        
        if (vbCmntAuth) { // 수정 권한존재시 표시
            var vcGrpCmntBtns = new cpr.controls.Container("grpCmntBtns");
            // Layout
            var voFormLayout2 = new cpr.controls.layouts.FormLayout();
            voFormLayout2.scrollable = false;
            voFormLayout2.setColumns(["1fr"]);
            voFormLayout2.setRows(["1fr", "25px", "25px", "25px", "25px", "1fr"]);
            voFormLayout2.setRowVisible(3, false);
            voFormLayout2.setRowVisible(4, false);
            vcGrpCmntBtns.setLayout(voFormLayout2);
            (function(container) {
                var vcBtnCmnuUpdate = new cpr.controls.Button("btnCmntUpdate");
                vcBtnCmnuUpdate.value = "수정";
                vcBtnCmnuUpdate.userData("type", "update");
                vcBtnCmnuUpdate.userData("cmntNo", poRowData.getValue("UNITY_CMNT_SN"));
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
                vcBtnCmntDelete.userData("cmntNo", poRowData.getValue("UNITY_CMNT_SN"));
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
                vcBtnCmntSave.userData("cmntNo", poRowData.getValue("UNITY_CMNT_SN"));
                vcBtnCmntSave.style.setClasses(["btn-primary"]);
                vcBtnCmntSave.addEventListener("click", onBtnCmntClick);
                
                container.addChild(vcBtnCmntSave, {
                    "colIndex": 0,
                    "rowIndex": 3,
                    "horizontalAlign": "center",
                    "width": 60
                });
                
                var vcBtnCmntRestore = new cpr.controls.Button("btnCmntRestore");
                vcBtnCmntRestore.value = "취소";
                vcBtnCmntRestore.userData("type", "restore");
                vcBtnCmntRestore.userData("cmntNo", poRowData.getValue("UNITY_CMNT_SN"));
                vcBtnCmntRestore.style.setClasses(["btn-gray"]);
                vcBtnCmntRestore.addEventListener("click", onBtnCmntClick);
                
                container.addChild(vcBtnCmntRestore, {
                    "colIndex": 0,
                    "rowIndex": 4,
                    "horizontalAlign": "center",
                    "width": 60
                });
            })(vcGrpCmntBtns);
            container.addChild(vcGrpCmntBtns, {
                "colIndex": 2,
                "rowIndex": 0,
                "colSpan": 1,
                "rowSpan": 2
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
    var vcFileUpload = null;
    
    vcGrpCmnt.getChildren().forEach(function(ctrl) {
        if (ctrl instanceof udc.cmn.cmnAutoHeightTextArea) {
            vcTxaCmnt = ctrl;
        } else if (ctrl instanceof udc.cmn.cmnMultiFileUpload) {
            vcFileUpload = ctrl;
        }
    });
    
    if (vsType == "update") { // 수정버튼
        vcGrpCmnt.readOnly = false;
        
        // 수정, 삭제버튼 숨김 저장버튼 활성화(저장, 삭제 동작시 재구성하기 때문에 초기화하지 않는다)
        vcGrpBtnCmnt.getLayout().setRowVisible(1, false);
        vcGrpBtnCmnt.getLayout().setRowVisible(2, false);
        vcGrpBtnCmnt.getLayout().setRowVisible(3, true);
        vcGrpBtnCmnt.getLayout().setRowVisible(4, true);
        
        // 파일 업로드 표시
        vcFileUpload.showFileBtn = false;
        
        // 텍스트 에리어 포커스
        vcTxaCmnt.focus();
        
    } else if (vsType == "restore") { // 취소 버튼
        
        if (_cmntIsModified(vnCmntNo, vcFileUpload, vcTxaCmnt)) {
            
            util.Msg.confirm(app, "CRM-M003", "답변", function() {
                var vnTargetIdx = voDsBrdDtlCmntList.findFirstRow("UNITY_CMNT_SN == '" + vnCmntNo + "'").getIndex();
                voDsBrdDtlCmntList.revertRow(vnTargetIdx);
                vcTxaCmnt.value = voDsBrdDtlCmntList.getValue(vnTargetIdx, "UNITY_CMNT_CN");
                vcFileUpload.getFiles();
                
                vcGrpCmnt.readOnly = true;
                vcFileUpload.showFileBtn = true;
                
                vcGrpBtnCmnt.getLayout().setRowVisible(1, true);
                vcGrpBtnCmnt.getLayout().setRowVisible(2, true);
                vcGrpBtnCmnt.getLayout().setRowVisible(3, false);
                vcGrpBtnCmnt.getLayout().setRowVisible(4, false);
            });
        } else {
            vcGrpCmnt.readOnly = true;
            vcFileUpload.showFileBtn = true;
            
            vcGrpBtnCmnt.getLayout().setRowVisible(1, true);
            vcGrpBtnCmnt.getLayout().setRowVisible(2, true);
            vcGrpBtnCmnt.getLayout().setRowVisible(3, false);
            vcGrpBtnCmnt.getLayout().setRowVisible(4, false);
        }
        
    } else { // 저장, 삭제 버튼
        var vnTargetIdx = voDsBrdDtlCmntList.findFirstRow("UNITY_CMNT_SN == '" + vnCmntNo + "'").getIndex();
        
        if (vsType == "delete") {
            util.Msg.confirm(app, "CRM-M016", "댓글", function() {
                voDsBrdDtlCmntList.deleteRow(vnTargetIdx);
                
                doCmntSave();
            });
            
        } else if (vsType = "save") {
            var newTextVal = vcTxaCmnt.value;
            voDsBrdDtlCmntList.setValue(vnTargetIdx, "UNITY_CMNT_CN", newTextVal);
            
            // 댓글 저장 서브미션 호출
            vcFileUpload.send(function() {
                
                voDsBrdDtlCmntList.setValue(vnTargetIdx, "ATFINO", vcFileUpload.atfino);
                
                doCmntSave();
            });
        }
    }
}

/**
 * 댓글 저장 서브미션
 */
function doCmntSave(pbInsertYn) {
    
    util.Submit.send(app, "subCmntSave", function(pbSuccess) {
        if (pbSuccess) {
            if (pbInsertYn) {
                app.lookup("cmnAutoTxaCmt").value = "";
                app.lookup("cmb1").clearSelection();
                app.lookup("rdb2").clearSelection();
                
                app.lookup("cmnMultifileupload2").atfino = null;
            }
            doList("save");
        }
    });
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
    /** @type cpr.data.DataMap */
    var voUserInfoMap = util.Auth.getUserInfo(app)
    var voUserInfo = voUserInfoMap.getDatas();
    app.lookup("dmUserInfo").build(voUserInfo);
    if (ValueUtil.isNull(app.lookup("dmUserInfo").getValue("WRD_TELNO"))) {
        app.lookup("dmUserInfo").setValue("WRD_TELNO", app.lookup("dmUserInfo").getValue("MOBILE"));
    }
    
    // TODO 관리자 권한(임시 테스트를 위해 역할 구분 코드 활용, 1: 총괄관리자, 2 : 관리자, 3 : 사용자)
    var vsGroupAuthrtSeCd = voUserInfo["GROUP_AUTHRT_SE_CD"].substr(1, 2);
    //    msAdminType = "generalAdmin";
    //TODO 이승재 - 여기 추후 주석 풀고 위에 msAdminType = "generalAdmin"; 지우기
    if (vsGroupAuthrtSeCd == "00" || vsGroupAuthrtSeCd == "10") { // 총괄 관리자             
        msAdminType = "generalAdmin";
        
    } else if (vsGroupAuthrtSeCd == "20") { // 관리자        
        msAdminType = "admin";
        
    } else { // 사용자
        msAdminType = "user";
    }
    
    // 답변 등록 날짜 현재 일자 구성(단순 표시용);
    app.lookup("optCmntWriDtVal").value = moment().format("YYYY-MM-DD");
    
    // 개발원일때 콜센터등록여부 수정 가능
    if (voUserInfo["INST_NO"] == '1000000949' && voUserInfo["INST_TYPE_SE_CD"] == '4')
        util.Control.setEnable(app, true, "rdb3");
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick( /* cpr.events.CMouseEvent */ e) {
    
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    
    if (msBrdDtlType == "READ") {
        if (_cmntRegIsModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpAutoTxaCmt").fieldLabel, function() {
                selectMdiListItem();
            });
        } else {
            selectMdiListItem();
        }
    } else {
        // 목록전환시 유효성 처리                
        if (_isModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                selectMdiListItem();
            });
        } else {
            selectMdiListItem();
        }
    }
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick( /* cpr.events.CMouseEvent */ e) {
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        var voDsBrdDtlList = app.lookup("dsBoardDtlList");
        
        // 기본 게시글 삭제
        voDsBrdDtlList.deleteRow(0);
        
        // 저장
        doSave("delete");
    });
}

/*
 * "저장" 버튼(btnUpdAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    
    // 변경 사항 체크
    if (!_isModified()) {
        util.Msg.alert(app, "INF-M006");
        return false;
    }
    
    // 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return;
    
    var vcHtmlEdit = app.lookup("cmnHtmlEditor");
    var vcfld = app.lookup("cmnMultifileupload");
    
    // 에디터 값 데이터 셋 저장
    var vsContent = vcHtmlEdit.getValue();
    if (ValueUtil.isNull(vsContent)) {
        util.Msg.alert(app, "WRN-M001", "내용");
        return false;
    }
    
    if (vsContent.length > 20008) {
        util.Msg.alert(app, "내용은 최대 20,000자 까지 입력 가능합니다.\n (현재 글자수: " + (vsContent.length - 8) + "자)");
        return false;
    }
    util.DataSet.setValue(app, "dsBoardDtlList", 0, "UNITY_BBSCTT_CN", vsContent);
    
    vcfld.send(doSave);
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    
    app.getContainer().scrollTo(0, 0);
    
    setBrdDtlBatCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var vnRowState = voDsBrdDtlList.getRowState(0);
    
    // TODO 취소 유효성 처리
    var vbIsModified = false;
    var vsEditVal = app.lookup("cmnHtmlEditor").getValue();
    
    if (vnRowState == 2) { // 신규등록시 제목, 내용만 변경사항 체크
        
        if (!ValueUtil.isNull(vsEditVal)) { // 내용 체크
            vbIsModified = true;
        } else if (!ValueUtil.isNull(app.lookup("ipbTitle").value)) { // 제목 체크
            vbIsModified = true;
        }
        
        if (vbIsModified) {
            // 신규등록 화면에서 취소시 화면전환
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                
                selectMdiListItem();
            });
        } else {
            selectMdiListItem();
        }
        
    } else {
        
        if (_isModified()) {
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                
                // 초기값 전환
                voDsBrdDtlList.revert();
                app.lookup("dsUseTaskSysSeCd").revert();
                app.lookup("cmnMultifileupload").getFiles();
                
                util.Control.redraw(app, "grpBoardDtl");
                
                setBrdDtlBatCrud("READ");
            });
        } else {
            setBrdDtlBatCrud("READ");
        }
        
    }
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e) {
    
    // 기본구성 콤포박스 셋팅
    if (e.property == "initValue") {
        msBbscttTypeSeCd = e.newValue["TYPE_CD"];
        msTaskwkSeCd = e.newValue["TASKWK_SE_CD"];
        
        app.lookup("dsCmbCtgrybSeCd").build(e.newValue["CTGRYB_SE_CD_DATAS"]);
        app.lookup("dsCmbTaskSysSeCd").build(e.newValue["TASK_SYS_SE_CD_DATAS"]);
        app.lookup("dsCmbTaskwkPrcsSeCd").build(e.newValue["TASKWK_PRCS_SE_CD"]);
        app.lookup("dsCmbTaskwkTaskfoSeCd").build(e.newValue["TASKWK_TASKFO_SE_CD"]);
        
        util.Control.redraw(app, ["cmbCtgrybSeCd", "cmbTaskSysSeCd"]);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCtgrybSeCdSelectionChange(e) {
    var cmbCtgrybSeCd = e.control;
    
    if (msAdminType == "user") return false;
    
    var voDsCmbTaskSysSeCd = app.lookup("dsCmbTaskSysSeCd");
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    
    var vaTaskwkSeNms = [];
    
    for (var i = 0; i < voDsUseTaskSysSeCd.getRowCount(); i++) {
        
        if (voDsUseTaskSysSeCd.getValue(i, "UNT_TASKWK_SE_CD") == msTaskwkSeCd) {
            var vsTaskwkNm = voDsCmbTaskSysSeCd.findFirstRow("CMMNS_CD_VALUE =='" + msTaskwkSeCd + "'").getValue("CMMNS_CD_VALUE_NM")
            vaTaskwkSeNms.push(vsTaskwkNm);
        } else {
            voDsUseTaskSysSeCd.realDeleteRow(i);
            i--;
        }
    }
    
    util.DataSet.setValue(app, "dsBoardDtlList", 0, "UNT_TASKWK_SE_NMS", vaTaskwkSeNms);
    
}

/*
 * "답변 등록하기" 버튼(btnComtSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnComtSaveClick(e) {
    var btnComtSave = e.control;
    
    var vsTxaVal = app.lookup("cmnAutoTxaCmt").value;
    var vcCmnFile = app.lookup("cmnMultifileupload2");
    
    if (!util.validate(app, "grpAutoTxaCmt")) return false;
    
    if (ValueUtil.isNull(vsTxaVal)) {
        util.Msg.alert(app, "답글 내용을 입력하세요.");
        return false;
    }
    
    vcCmnFile.send(function() {
        
        var voDsBrdCmntList = app.lookup("dsBoardDtlCmntList");
        var voInsertRowData = {
            UNITY_BBSCTT_ESNTAL_NO: mnBrdSeq,
            UNITY_CMNT_SN: "",
            UNITY_CMNT_CN: vsTxaVal,
            OGDP_INST_NO: util.DataMap.getValue(app, "dmUserInfo", "INST_NO"),
            OGDP_DEPT_CD: util.DataMap.getValue(app, "dmUserInfo", "DEPT_CD"),
            CNTN_IP_ADDR: util.DataMap.getValue(app, "dmUserInfo", "L_LOGIN_IP"),
            TASKWK_PRCS_SE_CD: app.lookup("rdb2").value,
            TASKWK_TASKFO_SE_CD: app.lookup("cmb1").value,
            ATFINO: vcCmnFile.atfino
            
        }
        
        voDsBrdCmntList.addRowData(voInsertRowData);
        
        doCmntSave(true);
    });
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb3SelectionChange(e) {
    var rdb3 = e.control;
    //    if(msBrdDtlType == "CREATE"){
    if (rdb3.value == 'Y') {
        app.lookup("cmnHtmlEditor").setValue("※콜센터로 접수된 문의사항입니다. 아래 내용을 참조하시어, 문의자에게 유선으로 24시간 이내 답변해 주시기 바랍니다." +
            "<br/><br/> <문의자 정보>" +
            "<br/> ▶성명/직책 : " +
            "<br/> ▶연락처 : " +
            "<br/> ▶기관명 : " +
            "<br/><br/><접수내용>" +
            "<br/> ▶일자 : " +
            "<br/> ▶내용 : " +
            "<br/> ▶특이사항 : ");
    } else {
        app.lookup("cmnHtmlEditor").setValue("");
    }
    //    }
}