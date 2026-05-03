/************************************************
 * @파일명 : itgRgnLibDtl.js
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
    
    var voDmParam = app.lookup("dmParam");
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    
    var vsType = poDataInfo["type"];
    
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
            OGDP_DEPT_CD: util.DataMap.getValue(app, "dmUserInfo", "DEPT_CD"),
            IMPRTN_NTC_YN: "N",
            FRST_RGTR_ID: util.DataMap.getValue(app, "dmUserInfo", "USER_ID"),
            FRST_RGTR_NM: util.DataMap.getValue(app, "dmUserInfo", "USER_NM"),
            FRST_REG_DT: moment().format("YYYYMMDDHHmmss"),
            RDCNT_NOCS: 0,
            CNTN_IP_ADDR: util.DataMap.getValue(app, "dmUserInfo", "L_LOGIN_IP"),
            UNT_TASKWK_SE_NMS: vsTaskSeNm,
            PSTG_BGNG_YMD: moment().format("YYYYMMDD")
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
        
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "N");
        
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
            
            // 공지 단위시스템 구성
            setTaskwkSeCd();
            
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
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    var vnUseTaskSysSeCnt = voDsUseTaskSysSeCd.getRowCount(); // 조회시스템
    
    var vsWriterId = app.lookup("dsBoardDtlList").getValue(0, "FRST_RGTR_ID");
    var vbUpdateAuth = false;
    
    // TODO 수정 권한 처리
    if (vsWriterId == util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
        // 본인 게시글일 경우
        vbUpdateAuth = true;
    } else if (msAdminType == "admin" && util.DataSet.getValue(app, "dsBoardDtlList", 0, "UNITY_BBSCTT_CTGRYB_SE_CD") != "005001" && vnUseTaskSysSeCnt == 1) {
        // 관리자 권한 && 여성가족부 업무구분이 아닐경우
        vbUpdateAuth = true;
    } else if (msAdminType == "generaAdminl") {
        // 총괄관리자
        vbUpdateAuth = true;
    }
    
    if (psType == "READ") {
        msBrdDtlType = "READ";
        
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "N");
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        // 공지유형, 공지단위시스템 숨김처리
        vcGrpBoradDtl.getLayout().setRowVisible(1, false);
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        // 조회시 업무구분 enabled 해제 
        util.Control.setEnable(app, true, "ipbCtgrybSeNm");
        
        if (vbUpdateAuth) { // 수정 권한에 따라 버튼 표시
            util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnList"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, true, ["btnList"]);
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnSave", "btnRestore"]);
        }
        
    } else {
        
        // TODO 수정 권한 처리
        if (msAdminType == "generaAdminl") {
            vcGrpBoradDtl.getLayout().setRowVisible(1, true);
            
        } else if (msAdminType == "admin") {
            vcGrpBoradDtl.getLayout().setRowVisible(1, false);
            app.lookup("cmbCtgrybSeCd").setFilter("CMMNS_CD_VALUE != 005001"); // 시스템 업무구분 제외
        }
        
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
 * 변경사항을 체크합니다.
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
    
    if (vsGroupAuthrtSeCd == "00" || vsGroupAuthrtSeCd == "10") { // 총괄 관리자             
        msAdminType = "generaAdminl";
        
    } else if (vsGroupAuthrtSeCd == "20") { // 관리자        
        msAdminType = "admin";
        
    } else { // 사용자
        msAdminType = "user"
    }
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick( /* cpr.events.CMouseEvent */ e) {
    
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    
    if (msBrdDtlType == "READ") {
        selectMdiListItem();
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
    
    // 공지단위 시스템 조건 체크 
    var vaUnDelRowIdxs = app.lookup("dsUseTaskSysSeCd").getRowStatedIndices(cpr.data.tabledata.RowState.UNCHANGED | cpr.data.tabledata.RowState.INSERTED);
    if (vaUnDelRowIdxs.length == 0) {
        util.Msg.alert(app, "하나 이상의 단위 시스템을 선택해야 합니다.");
        return false;
    }
    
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
        
        util.Control.redraw(app, ["cmbCtgrybSeCd", "cmbTaskSysSeCd"]);
    }
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e) {
    var sipb1 = e.control;
    
    var voDsUseTaskSysSeCd = app.lookup("dsUseTaskSysSeCd");
    var values = [];
    
    voDsUseTaskSysSeCd.getRowDataRanged().forEach(function(rowData) {
        values.push(rowData["UNT_TASKWK_SE_CD"]);
    });
    
    var voInitValue = {
        BBSCTT_TYPE_SE_CD: msBbscttTypeSeCd,
        UNITY_BBSCTT_CTGRYB_SE_CD: util.DataSet.getValue(app, "dsBoardDtlList", 0, "UNITY_BBSCTT_CTGRYB_SE_CD"),
        VALUES: values
    }
    
    util.Dialog.open(app, "app/exam/demo/itgBrd/itgNtcCmn/itgNtcCmnSysCdPop", "공지 기관", 440, 540, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        if (!ValueUtil.isNull(returnValue)) {
            var vaTaskWkNms = returnValue["UNT_TASKWK_SE_NMS"];
            var vaTaskWkCds = returnValue["UNT_TASKWK_SE_CDS"];
            var vsCtgrybSeCd = returnValue["CTGRYB_SE_CD"];
            var vsCtgrybSeNm = returnValue["CTGRYB_SE_NM"];
            
            sipb1.value = vaTaskWkNms.toString().replace(/ /g, "");
            
            // 사용 시스템 전체 제거                                  
            voDsUseTaskSysSeCd.clearData();
            
            vaTaskWkCds.forEach(function(taskwkSeCd, idx) {
                voDsUseTaskSysSeCd.addRowData({
                    UNITY_BBSCTT_ESNTAL_NO: mnBrdSeq,
                    UNT_TASKWK_SE_CD: taskwkSeCd,
                    UNT_TASKWK_SE_NM: vaTaskWkNms[idx]
                });
            });
            
            // 1개 이상의 단위 시스템을 선택했거나 선택한 업무가 단위업무에 포함되지 않을때 표시            
            var voFindRow = app.lookup("dsCmbCtgrybSeCd").findFirstRow("CMMNS_CD_VALUE == '" + vsCtgrybSeCd + "'");
            
            if (vaTaskWkCds.length > 1 || !voFindRow) {
                setGrpCtgrybSeCd(false, vsCtgrybSeNm);
            } else {
                setGrpCtgrybSeCd(true);
            }
            
            app.lookup("cmbCtgrybSeCd").value = vsCtgrybSeCd;
        }
        
    }, voInitValue);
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
    var vcSipbTaskwkSeCd = app.lookup("sipbTaskwkSeCd");
    
    var vaTaskwkSeNms = [];
    if (cmbCtgrybSeCd.value == "005001") { // 시스템 선택할 경우 전체 공지
        vcSipbTaskwkSeCd.enabled = false;
        
        voDsCmbTaskSysSeCd.getRowDataRanged().forEach(function(row) {
            var voFindRow = voDsUseTaskSysSeCd.findFirstRow("UNT_TASKWK_SE_CD == '" + row["CMMNS_CD_VALUE"] + "'");
            vaTaskwkSeNms.push(row["CMMNS_CD_VALUE_NM"]);
            
            if (!voFindRow) {
                voDsUseTaskSysSeCd.addRowData({
                    UNT_TASKWK_SE_CD: row["CMMNS_CD_VALUE"]
                });
            }
        });
        
    } else {
        vcSipbTaskwkSeCd.enabled = true;
        
        for (var i = 0; i < voDsUseTaskSysSeCd.getRowCount(); i++) {
            
            if (voDsUseTaskSysSeCd.getValue(i, "UNT_TASKWK_SE_CD") == msTaskwkSeCd) {
                var vsTaskwkNm = voDsCmbTaskSysSeCd.findFirstRow("CMMNS_CD_VALUE =='" + msTaskwkSeCd + "'").getValue("CMMNS_CD_VALUE_NM")
                vaTaskwkSeNms.push(vsTaskwkNm);
            } else {
                voDsUseTaskSysSeCd.realDeleteRow(i);
                i--;
            }
        }
    }
    
    util.DataSet.setValue(app, "dsBoardDtlList", 0, "UNT_TASKWK_SE_NMS", vaTaskwkSeNms);
    vcSipbTaskwkSeCd.redraw();
}

/*
 * "내용내려받기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    dowloadHtml(app.lookup("hsptCont").value, app.lookup("ipbTitle").value, app.lookup("ipbTitle").value);
}

function dowloadHtml(htmlContent, htmlTitle, fimeNm){
    var blod = new Blob(["제목 : " + htmlTitle + "<br/>", "내용 : " + "<br/>" + htmlContent], {
        type:'text/html'
    });
    
    var url = URL.createObjectURL(blod);
    
    var a = document.createElement("a");
    a.href = url;
    a.download = fimeNm;
    
    document.body.appendChild(a);
    
    a.click();
    
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
        
}