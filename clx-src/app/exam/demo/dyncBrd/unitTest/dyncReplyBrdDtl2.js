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

var mnSeltBrdReplySeq = null; // 목록화면에서 선택한 답글 고유번호(기본 게시글일경우 0)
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
    var voDsBrdDtlList = app.lookup("dsBoardDtlList");
    
    var vsType = poDataInfo["type"];
    
    // 컨텐츠 초기화
    resetBoardContents();
    
    if (vsType == "CREATE") { // 신규
        
        // 상세 게시글 답글 순번 0번 삽입
        mnSeltBrdReplySeq = 0;
        
        // 신규 생성여부(재조회시 조회수 카운트 제어용)        
        voDmParam.setValue("strCreateYn", "Y");
        
        // 게시글 공개 기본값 설정
        var vsRlsType = util.DataMap.getValue(app, "dmBoardInfo", "BBSCTT_RLS_TYPE_NM");
        var vsRlsYn = "Y";
        
        if (vsRlsType == "3") { // 공개,비밀글 설정가능 (1 : 공개, 2: 설정, 3 : 비공개)
            vsRlsYn = "N";
        }
        
        // 신규 데이터 삽입
        var voRowData = {
            NTABRD_ESNTAL_NO: msBrdId,
            BBSCTT_ESNTAL_NO: "",
            RLS_YN: "Y",
            NTC_MATTER_YN: "N",
            FRST_RGTR_ID: util.DataMap.getValue(app, "dmUserInfo", "USER_ID"),
            FRST_RGTR_NM: util.DataMap.getValue(app, "dmUserInfo", "USER_NM"),
            FRST_REG_DT: moment().format("YYYYMMDDHHmmss"),
            RDCNT_NOCS: 0
        }
        
        voDsBrdDtlList.addRowData(voRowData);
        
        setBoardContentsCrud("CREATE");
        
    } else if (vsType == "READ") { //조회
        // 게시글 번호, 답글 번호 멤버변수 등록       
        mnBrdSeq = poDataInfo["BBSCTT_ESNTAL_NO"];
        mnSeltBrdReplySeq = poDataInfo["RETE_ESNTAL_NO"];
        
        voDmParam.setValue("BBSCTT_ESNTAL_NO", mnBrdSeq);
        voDmParam.setValue("RETE_ESNTAL_NO", mnSeltBrdReplySeq);
        util.DataMap.setValue(app, "dmParam", "strCreateYn", "N");
        
        // 재조회시 셀렉트할 타켓 Key값 셋팅        
        setDsFindRowKey(mnBrdSeq, mnSeltBrdReplySeq);
        
        // 게시글 리스트, 답글 리스트, 게시글 추가 컬럼 데이터 조회
        doList();
    }
}
exports.setMasterData = setMasterData;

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
 * 게시글 컨텐츠 영역을 초기화 합니다.
 */
function resetBoardContents() {
    
    mnBrdSeq = "";
    mnSeltBrdReplySeq = "";
    
    /* 데이터 초기화 */
    app.lookup("dsBoardDtlList").clearData();
    app.lookup("dsBoardDtlReplyList").clearData();
    app.lookup("dsBoardDtlColDataList").clearData();
    app.lookup("dmColData").reset();
    app.lookup("dmReplyColData").reset();
    
    /* 기본 게시글 컨텐츠 초기화 */
    var vcGrpDtlBody = app.lookup("grpDtlBody");
    var vcGrpDtlTitle = app.lookup("grpDtlTitle");
    var vcGrpDtlCont = app.lookup("grpBoardDtl");
    
    vcGrpDtlBody.readOnly = true;
    vcGrpDtlTitle.visible = true;
    vcGrpDtlCont.visible = false;
    
    // 기본 게시글 바디에 답글 고유번호 삽입(0)
    vcGrpDtlBody.userData("RETE_ESNTAL_NO", 0);
    
    // insert 스타일 클래스 제거 
    if (vcGrpDtlBody.style.hasClass("reply-insert")) {
        vcGrpDtlBody.style.removeClass("reply-insert");
    }
    
    // 하이라이트 스타일 클래스 제거    
    if (vcGrpDtlTitle.style.hasClass("highlight-target")) {
        vcGrpDtlTitle.style.removeClass("highlight-target");
    }
    
    // 파일 초기화
    app.lookup("cmnMultifileupload").removeAllFiles();
    
    // 답글 컨텐츠 제거
    var vcGrpData = app.lookup("grpData");
    vcGrpData.getChildren().forEach(function(ctrl) {
        if (ctrl.id != "grpDtlBody" && ctrl.id != "comDataTitle") {
            vcGrpData.removeChild(ctrl, true);
        }
    });
    
}

/**
 * 목록 화면에서 재조회시 기존 선택한 로우를 재선택하기 위한 셋팅
 * 목록 리스트와 상세 저장 리스트를 구분지어 사용하기 때문에 옵션으로 적용하는 _findRowCondition 직접적용
 * @param {Number} pnBrdSeq 게시글 번호 key
 * @param {Number} pnBrdReplySeq 답글 번호 key
 */
function setDsFindRowKey(pnBrdDtlSeq, pnBrdReplySeq) {
    var host = app.getHostAppInstance();
    var hostBrdList = host.lookup("dsBoardList");
    
    hostBrdList._findRowCondition = "BBSCTT_ESNTAL_NO == '" + pnBrdDtlSeq + "' && RETE_ESNTAL_NO == '" + pnBrdReplySeq + "'";
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            /* 상세 게시글 데이터 구성 */
            setDtlFormData();
            
            /* 답글 게시글 데이터, 폼 구성*/
            setReplyFormData();
            
            setBoardContentsCrud("READ");
            
            if (psStatus == "save") {
                
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    // 스크롤  최상단 이동        
                    app.getContainer().scrollTo(0, 0);
                });
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 * @param {"DELETE"} psType 저장동작 타입
 */
function doSave(psType) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psType == "DELETE") {
                selectMdiItem();
            } else {
                // 저장후 게시글 번호 key값 셋팅
                var voSubSave = app.lookup("subSave");
                var vnBrdSeq = voSubSave.getMetadata("BBSCTT_ESNTAL_NO");
                
                // 답글 수정 및 생성일 경우
                var vnReteEsnNo = voSubSave.getMetadata("RETE_ESNTAL_NO");
                if (vnReteEsnNo) {
                    mnSeltBrdReplySeq = vnReteEsnNo;
                    util.DataMap.setValue(app, "dmParam", "RETE_ESNTAL_NO", vnReteEsnNo);
                }
                
                if (!ValueUtil.isNull(vnBrdSeq)) {
                    util.DataMap.setValue(app, "dmParam", "BBSCTT_ESNTAL_NO", vnBrdSeq);
                    
                    // 목록 리스트와 저장 리스트를 구분지어 사용하기 때문에 옵션으로 적용하는 _findRowCondition 직접적용
                    setDsFindRowKey(vnBrdSeq);
                }
                
                doList("save");
            }
        }
    });
}

/**
 * 기본 게시글 구성
 */
function setDtlFormData() {
    
    // 타이틀 셋팅
    if (mnSeltBrdReplySeq == 0) {
        app.lookup("grpDtlTitle").style.addClass("highlight-target");
    }
    
    app.lookup("optDtlTitle").value = util.DataSet.getValue(app, "dsBoardDtlList", 0, "BBSCTT_TTL_NM");
    app.lookup("optDtlNm").value = util.DataSet.getValue(app, "dsBoardDtlList", 0, "FRST_RGTR_NM");
    
    // 추가컬럼 데이터를 셋팅합니다.
    setDtlAddColData();
    
    // 첨부 파일 조회
    app.lookup("cmnMultifileupload").getFiles();
}

/**
 * 게시글 추가 컬럼 데이터를 입력합니다.
 */
function setDtlAddColData() {
    
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var voDmColData = app.lookup("dmColData");
    
    // 추가 데이터 컬럼 초기화
    voDmColData.reset();
    
    var vnRowCnt = voDsBrdDtlColDataList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        var vsColId = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_ESNTAL_ID");
        
        if (!ValueUtil.isNull(vsColId)) {
            var vsColVal = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_CN");
            
            if (!ValueUtil.isNull(voDmColData.getHeader(vsColId))) {
                voDmColData.setValue(vsColId, vsColVal);
                // origin 값 셋팅
                voDmColData.getHeader(vsColId).userAttr("originVal", vsColVal);
            }
        }
    }
    
    voDsBrdDtlColDataList.setRowStateRanged(cpr.data.tabledata.RowState.UNCHANGED);
    
    util.Control.redraw(app, "grpBoardDtl");
}

/**
 * 게시글 추가 컬럼 데이터를 입력합니다.
 */
function setReplyAddColData() {
    
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var voDmReplyColData = app.lookup("dmReplyColData");
    voDmReplyColData.reset();
    
    voDmReplyColData.setValue("RETE_ESNTAL_NO", mnSeltBrdReplySeq);
    var vnRowCnt = voDsBrdDtlColDataList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        
        if (voDsBrdDtlColDataList.getValue(i, "RETE_ESNTAL_NO") != mnSeltBrdReplySeq) continue;
        
        var vsColId = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_ESNTAL_ID");
        
        if (!ValueUtil.isNull(vsColId)) {
            var vsColVal = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_CN");
            
            if (!ValueUtil.isNull(voDmReplyColData.getHeader(vsColId))) {
                voDmReplyColData.setValue(vsColId, vsColVal);
                // origin 값 셋팅
                voDmReplyColData.getHeader(vsColId).userAttr("originVal", vsColVal);
            }
        }
    }
    
    voDsBrdDtlColDataList.setRowStateRanged(cpr.data.tabledata.RowState.UNCHANGED);
    
    util.Control.redraw(app, "grpBoardDtl");
}

/**
 * 게시글 추가 컬럼 데이터를 위한 데이터 맵을 구성합니다.
 */
function setInsertReplyAddColData() {
    
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var voDmReplyColData = app.lookup("dmInsertReplyColData");
    voDmReplyColData.reset();
    
    voDmReplyColData.setValue("BBSCTT_ESNTAL_NO", mnBrdSeq);
    voDmReplyColData.setValue("RETE_ESNTAL_NO", "");
    
    var vnRowCnt = voDsBrdDtlColDataList.getRowCount();
    
    for (var i = 0; i < vnRowCnt; i++) {
        
        var vsColId = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_ESNTAL_ID");
        
        if (!ValueUtil.isNull(vsColId)) {
            var vsColVal = voDsBrdDtlColDataList.getValue(i, "NTABRD_COL_CN");
            
            if (!ValueUtil.isNull(voDmReplyColData.getHeader(vsColId))) {
                voDmReplyColData.setValue(vsColId, vsColVal);
                // origin 값 셋팅
                voDmReplyColData.getHeader(vsColId).userAttr("originVal", vsColVal);
            }
        }
    }
    
    voDsBrdDtlColDataList.setRowStateRanged(cpr.data.tabledata.RowState.UNCHANGED);
    
    util.Control.redraw(app, "grpBoardDtl");
}

/**
 * 답글 게시글 구성
 */
function setReplyFormData() {
    
    // 답글 컨텐츠 구성
    drawBoardReplyForm();
}

/**
 * 게시글 상세 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setBoardContentsCrud(psType) {
    
    var vsWriterId = app.lookup("dsBoardDtlList").getValue(0, "FRST_RGTR_ID");
    var vcGrpDtlCont = app.lookup("grpDtlCont");
    var vcEditer = app.lookup("cmnHtmlEditor");
    var vnRowIdx = 0;
    
    // 현재 선택된 게시글, 답글의 Body 그룹 반환
    var vcTargetBody = getTargetCtrl("body");
    var voDsBrdReplyList = app.lookup("dsBoardDtlReplyList");
    
    if (mnSeltBrdReplySeq != 0 && psType != "CREATE") { // 답글인경우       
        vnRowIdx = voDsBrdReplyList.findFirstRow("RETE_ESNTAL_NO == '" + mnSeltBrdReplySeq + "'").getIndex();
        vsWriterId = voDsBrdReplyList.getValue(vnRowIdx, "RETE_WRTR_ID");
        vcEditer = getTargetCtrl("editer");
        vcGrpDtlCont = vcEditer.getParent();
    }
    
    var vbUpdateAuth = false;
    
    // TODO 수정 권한 처리
    if (mbAdmin || vsWriterId == util.DataMap.getValue(app, "dmUserInfo", "USER_ID")) {
        vbUpdateAuth = true;
    }
    
    // 답글관련 버튼 visible처리
    util.Control.setVisible(app, false, ["btnReplySave", "btnReplyRestore"]);
    
    if (psType == "READ") {
        
        // 타겟 게시물이 기본 게시글일경우
        if (mnSeltBrdReplySeq == 0) {
            util.Control.setVisible(app, true, "grpBoardDtl");
            
            // 글 설정 항목 visible 처리
            app.lookup("grpBoardDtl").getLayout().setRowVisible(1, false);
        }
        
        util.Control.setReadOnly(app, true, vcTargetBody.id);
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpDtlCont.getLayout().setRowVisible(0, true);
        vcGrpDtlCont.getLayout().setRowVisible(1, false);
        
        if (vbUpdateAuth) { // 수정 권한 존재시
            util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btnList", "btnReply"]);
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, true, ["btnList", "btnReply"]);
            util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnSave", "btnRestore"]);
        }
        
        msBrdDtlType = "READ";
        
    } else {
        
        if (psType == "CREATE") { // 무조건 게시글 (답글쓰기는 따로관리)
            
            /* 중요공지 표시 여부*/
            var vsImprtnYn = util.DataMap.getValue(app, "dmBoardInfo", "IMPRTN_NTC_YN");
            var vsRlsType = util.DataMap.getValue(app, "dmBoardInfo", "BBSCTT_RLS_TYPE_NM");
            
            if (vsImprtnYn == "Y" && mbAdmin) {
                app.lookup("cbxNctYn").visible = true;
            }
            
            if (vsRlsType == "2") { // 공개, 비밀글 설정가능 (1 : 공개, 3 : 비공개)
                app.lookup("cbxRlsYn").visible = true;
            }
            
            // 중요공지, 비밀글 모두 사용안하면 글성정 항목 visible 처리
            if (!app.lookup("cbxNctYn").visible && !app.lookup("cbxRlsYn").visible) {
                app.lookup("grpBoardDtl").getLayout().setRowVisible(1, false);
            } else {
                app.lookup("grpBoardDtl").getLayout().setRowVisible(1, true);
            }
            
            /* 등록은 무조건 기본 게시글*/
            util.Control.setVisible(app, true, "grpBoardDtl");
            util.Control.setReadOnly(app, false, "grpDtlBody");
            
            // 상세 타이틀 숨기기, 목록버튼 숨기기
            util.Control.setVisible(app, false, ["grpDtlTitle", "btnList"]);
            
            // 기본상세 컨텐츠 바디그룹에 스타일 class를 추가하여 일반 등록화면과 동일하게 변경
            app.lookup("grpDtlBody").style.addClass("reply-insert");
            
            // html스니펫, 에디터 전환 
            vcGrpDtlCont.getLayout().setRowVisible(0, false);
            vcGrpDtlCont.getLayout().setRowVisible(1, true);
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue("");
            });
            
            msBrdDtlType = "CREATE";
            
        } else if (psType == "UPDATE") {
            vcTargetBody.readOnly = false;
            
            // 타겟 게시물이 기본 게시글일경우
            if (mnSeltBrdReplySeq == 0) {
                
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
                    app.lookup("grpBoardDtl").getLayout().setRowVisible(1, false);
                } else {
                    app.lookup("grpBoardDtl").getLayout().setRowVisible(1, true);
                }
                
                // html스니펫, 에디터 전환 
                vcGrpDtlCont.getLayout().setRowVisible(0, false);
                vcGrpDtlCont.getLayout().setRowVisible(1, true);
                
                var vsSeltContVal = util.DataSet.getValue(app, "dsBoardDtlList", 0, "BBSCTT_CN");
                
                // 렌더링 완료 후 동작(에디터 load 이후)
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue(vsSeltContVal);
                });
                
            } else { // 답글인 경우
                
                vcGrpDtlCont.getLayout().setRowVisible(0, false);
                vcGrpDtlCont.getLayout().setRowVisible(1, true);
                
                var vsTargetContVal = voDsBrdReplyList.getValue(vnRowIdx, "RETE_CN");
                
                cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                    vcEditer.setValue(vsTargetContVal);
                });
            }
            
            msBrdDtlType = "UPDATE";
        }
        
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnDelete", "btnUpdate", "btnReply"]);
    }
}

/**
 * 목록에서 선택한 게시글의 자식 컨트롤을 반환합니다.
 * @param {"body" | "title" | "contents" | "editer" | "file"} psType 반환 그룹 타입
 * @return {cpr.controls.Control} 컨트롤
 */
function getTargetCtrl(psType) {
    
    var vcGrpData = app.lookup("grpData");
    var vaChilds = vcGrpData.getChildren();
    
    for (var i = 0; i < vaChilds.length; i++) {
        var vnReteEsntalNo = vaChilds[i].userData()["RETE_ESNTAL_NO"];
        
        if (mnSeltBrdReplySeq == vnReteEsntalNo) {
            if (psType == "body") {
                return vaChilds[i];
            } else if (psType == "title") {
                return vaChilds[i].getFirstChild();
            } else {
                if (psType == "contents") {
                    return vaChilds[i].getLastChild();
                } else if (psType == "file") {
                    var vcReturnCtrl;
                    
                    vaChilds[i].getLastChild().getChildren().forEach(function(ctrl) {
                        if (ctrl.type == "udc.cmn.cmnMultiFileUpload") {
                            vcReturnCtrl = ctrl;
                            return false;
                        }
                    });
                    
                    return vcReturnCtrl;
                } else {
                    var vcReturnCtrl;
                    
                    vaChilds[i].getAllRecursiveChildren().forEach(function(ctrl) {
                        if (ctrl.type == "udc.cmn.cmnHtmlEditor") {
                            vcReturnCtrl = ctrl;
                            return false;
                        }
                    });
                    
                    return vcReturnCtrl;
                }
            }
            break;
        }
    }
}
/**
 * 기본 게시글 입력 폼 을 구성합니다.
 */
function drawBoardDtlForm() {
    
    var vcGrpBrdForm = app.lookup("grpBoardDtl");
    var voDsBrdColList = app.lookup("dsBoardColList");
    
    if (voDsBrdColList.getRowCount() > 0) {
        
        voDsBrdColList.setFilter("NTABRD_TMPT_SE_CD == 1");
        // 상세, 답글상세의 경우 게시판 템플릿 구분코드로 구분
        
        var vaDsBrdColDatas = voDsBrdColList.getRowDataRanged();
        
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
            
            // 기본 게시글 그룹폼의 로우를 추가합니다.        
            var voGrpBrdLot = vcGrpBrdForm.getLayout();
            var vaRows = voGrpBrdLot.getRows();
            var vaChildCtrl = vcGrpBrdForm.getChildren();
            
            vaRows.unshift("25px");
            voGrpBrdLot.setRows(vaRows);
            
            // row 추가에 따른 기본 컨트롤 항목이동       
            vaChildCtrl.forEach(function(ctrl) {
                var voCons = vcGrpBrdForm.getConstraint(ctrl);
                if (voCons.rowIndex == 0 || voCons.rowIndex == 1) return;
                
                voCons.rowIndex += 1;
                vcGrpBrdForm.replaceConstraint(ctrl, voCons);
            });
        }
        
        // 글설정 영역기본 visible
        vcGrpBrdForm.getLayout().setRowVisible(1, false);
        
        /* 내용, 첨부파일 autoSize 적용 */
        var vnRowCnt = vcGrpBrdForm.getLayout().getRows().length;
        
        for (var i = 0; i < vnRowCnt; i++) {
            if (i >= vnRowCnt - 2) {
                vcGrpBrdForm.getLayout().setRowAutoSizing(i, true);
            } else {
                vcGrpBrdForm.getLayout().setRowAutoSizing(i, false);
            }
        }
        
        /* 상세 컨트롤 삽입 */
        vaDsBrdColDatas.forEach(function(rowData) {
            createBoardCtrl(vcGrpBrdForm, rowData);
        });
        
    }
    
    /* 조회수 표시 여부*/
    var vsRdcntYn = util.DataMap.getValue(app, "dmBoardInfo", "RDCNT_INDCT_YN");
    if (vsRdcntYn == "Y") {
        showBoardDtlFormRdcnt();
    }
}

/**
 * 조회수 표시 여부에 따른 기본 게시글 상세 프리폼 적용
 */
function showBoardDtlFormRdcnt() {
    
    var vcGrpBrdForm = app.lookup("grpBoardDtl");
    var vcOptRdCnt = vcGrpBrdForm.getChild("vcOptRdCnt");
    var vcOptRdCntVal = vcGrpBrdForm.getChild("optRdcntVal");
    
    var vcOptWriDtVal = app.lookup("optDtlWriDtVal");
    
    var voConst = {
        rowIndex: 0,
        colIndex: 5
    };
    
    // 조회수 표시       
    vcGrpBrdForm.replaceConstraint(vcOptWriDtVal, voConst);
    
    var vcOptRdCnt = new cpr.controls.Output("optRdCnt");
    vcOptRdCnt.value = "조회수";
    vcOptRdCnt.style.addClass("label");
    
    var vcOptRdCntVal = new cpr.controls.Output("optRdcntVal");
    vcOptRdCntVal.bind("value").toDataSet(app.lookup("dsBoardDtlList"), "RDCNT_NOCS", 0);
    vcOptRdCntVal.fieldLabel = "조회수";
    
    vcGrpBrdForm.addChild(vcOptRdCnt, {
        rowIndex: 0,
        colIndex: 6
    });
    vcGrpBrdForm.addChild(vcOptRdCntVal, {
        rowIndex: 0,
        colIndex: 7
    });
    
}

/**
 * 전체 답글의 컨텐츠 영역을 그립니다.
 */
function drawBoardReplyForm() {
    
    // 답글 컨텐츠 초기화
    var vcGrpData = app.lookup("grpData");
    vcGrpData.getChildren().forEach(function(ctrl) {
        if (ctrl.id != "grpDtlBody" && ctrl.id != "comDataTitle") {
            vcGrpData.removeChild(ctrl, true);
        }
    });
    
    var voDsBrdDtlReplyList = app.lookup("dsBoardDtlReplyList");
    var vnRowCnt = voDsBrdDtlReplyList.getRowCount();
    
    if (vnRowCnt == 0) return;
    
    // 답글 갯수만큼 컨텐츠 생성
    for (var i = 0; i < vnRowCnt; i++) {
        var voRow = voDsBrdDtlReplyList.getRow(i);
        
        var vcGrpReplyBody = createBoardReplyBody(voRow);
        
        app.lookup("grpData").addChild(vcGrpReplyBody, {
            "autoSize": "height",
            "width": "1260px",
            "height": "637px"
        });
        
        if (!ValueUtil.isNull(voRow.getValue("ATFINO"))) {
            // 컨텐츠 생성 후 파일 불러오기
            vcGrpReplyBody.getAllRecursiveChildren().forEach(function(ctrl) {
                if (ctrl.type == "udc.cmn.cmnMultiFileUpload") {
                    ctrl.getFiles();
                }
            });
        }
    }
    
    // 답글 타겟 데이터 삽입
    setReplyAddColData();
}

/**
 * 답글 게시글 Body를 생성합니다.
 * @param {cpr.data.IDataRow} poRow
 */
function createBoardReplyBody(poRow) {
    
    var vnReteEsntalNo = poRow.getValue("RETE_ESNTAL_NO");
    var vaTitleStyClss = ["form-box-reply-title"];
    var vbContVisible = false;
    
    if (vnReteEsntalNo == mnSeltBrdReplySeq) {
        vaTitleStyClss.push("highlight-target");
        vbContVisible = true;
    }
    
    /* 답글 BODY 생성(타이틀 + 컨텐츠)*/
    var vcGrpReplyBody = new cpr.controls.Container("grpReplyBody" + vnReteEsntalNo);
    vcGrpReplyBody.userData("RETE_ESNTAL_NO", vnReteEsntalNo);
    vcGrpReplyBody.readOnly = true;
    
    vcGrpReplyBody.style.setClasses(["form-box-reply"]);
    // Layout
    var voReplyBodyVtiLot = new cpr.controls.layouts.VerticalLayout();
    voReplyBodyVtiLot.spacing = 0;
    vcGrpReplyBody.setLayout(voReplyBodyVtiLot);
    (function(container) {
        var vcGrpReplyTitle = new cpr.controls.Container("grpReplyTitle");
        vcGrpReplyTitle.style.setClasses(vaTitleStyClss);
        vcGrpReplyTitle.addEventListener("click", grpTitleClick);
        // Layout
        var voReplyTitFormLot = new cpr.controls.layouts.FormLayout();
        voReplyTitFormLot.scrollable = false;
        voReplyTitFormLot.topMargin = "0px";
        voReplyTitFormLot.rightMargin = "0px";
        voReplyTitFormLot.bottomMargin = "0px";
        voReplyTitFormLot.leftMargin = "0px";
        voReplyTitFormLot.horizontalSpacing = "0px";
        voReplyTitFormLot.verticalSpacing = "0px";
        voReplyTitFormLot.setColumns(["3fr", "1fr", "30px"]);
        voReplyTitFormLot.setRows(["1fr"]);
        vcGrpReplyTitle.setLayout(voReplyTitFormLot);
        (function(container) {
            var vcOptReplyTitle = new cpr.controls.Output("optReplyTitle");
            vcOptReplyTitle.value = "RE : " + poRow.getValue("RETE_TTL_NM");
            vcOptReplyTitle.ellipsis = true;
            vcOptReplyTitle.unselectable = true;
            vcOptReplyTitle.style.setClasses(["reply-title"]);
            container.addChild(vcOptReplyTitle, {
                "colIndex": 0,
                "rowIndex": 0
            });
            var vcOptReplyWriNm = new cpr.controls.Output("optReplyWriNm");
            vcOptReplyWriNm.value = poRow.getValue("RETE_WRTR_NM");
            vcOptReplyWriNm.unselectable = true;
            vcOptReplyWriNm.style.setClasses(["reply-info"]);
            container.addChild(vcOptReplyWriNm, {
                "colIndex": 1,
                "rowIndex": 0
            });
            var vcOptTitleIcon = new cpr.controls.Output("optReplyTitleIcon");
            vcOptTitleIcon.value = "";
            vcOptTitleIcon.style.setClasses(["reply-expander"]);
            container.addChild(vcOptTitleIcon, {
                "colIndex": 2,
                "rowIndex": 0
            });
        })(vcGrpReplyTitle);
        container.addChild(vcGrpReplyTitle, {
            "width": "1260px",
            "height": "38px"
        });
        
        // 답글 내부 폼 생성
        var vcReplyForm = createBoardReplyForm(poRow);
        vcReplyForm.visible = vbContVisible;
        container.addChild(vcReplyForm, {
            "autoSize": "height",
            "width": "1260px",
            "height": "584px"
        });
    })(vcGrpReplyBody);
    
    return vcGrpReplyBody;
}
/**
 * 답글상세 항목의 기본 프리폼을 생성합니다.
 * @param {cpr.data.IDataRow} poRow 답글 리스트 데이터 index
 * @param {Boolean} pbInsert 답글 작성 여부 (기본값 설정)
 */
function createBoardReplyForm(poRow, pbInsert) {
    
    var vnRowIdx = poRow.getIndex();
    var vaSetRows = ["25px", "25px", "25px", "400px", "100px"]; // 기본 row수
    
    var voDsBrdColList = app.lookup("dsBoardColList");
    
    voDsBrdColList.setFilter("NTABRD_TMPT_SE_CD == 2");
    
    var vaDsBrdColDatas = voDsBrdColList.getRowDataRanged();
    var maxRowIdx = 1;
    
    if (vaDsBrdColDatas.length > 0) {
        var vaRowIdx = [];
        vaDsBrdColDatas.forEach(function(rowData) {
            var voColConst = JSON.parse(rowData["COL_PLACEM_INFO_CN"]);
            var vnRowIdx = voColConst["rowIndex"];
            vaRowIdx.push(vnRowIdx);
        });
        
        maxRowIdx = vaRowIdx.reduce(function(a, b) {
            return Math.max(a, b);
        });
        
        for (var i = maxRowIdx; i > 1; i--) {
            vaSetRows.unshift("25px");
        }
    }
    
    // 조회수 표시여부 설정
    var vsRdcntYn = util.DataMap.getValue(app, "dmBoardInfo", "RDCNT_INDCT_YN");
    
    var vcBrdReplyForm = new cpr.controls.Container("grpBrdReplyForm");
    vcBrdReplyForm.fieldLabel = "답글 상세";
    
    vcBrdReplyForm.style.setClasses(["form-box"]);
    // Layout
    var voBrdReplyFormLayout = new cpr.controls.layouts.FormLayout();
    voBrdReplyFormLayout.userResizingMode = "none";
    voBrdReplyFormLayout.topMargin = "4px";
    voBrdReplyFormLayout.rightMargin = "5px";
    voBrdReplyFormLayout.bottomMargin = "4px";
    voBrdReplyFormLayout.leftMargin = "5px";
    voBrdReplyFormLayout.horizontalSpacing = "10px";
    voBrdReplyFormLayout.verticalSpacing = "8px";
    voBrdReplyFormLayout.horizontalSeparatorWidth = 1;
    voBrdReplyFormLayout.setColumns(["58px", "1fr", "45px", "1fr", "45px", "1fr", "45px", "1fr"]);
    voBrdReplyFormLayout.setUseColumnShade(0, true);
    voBrdReplyFormLayout.setUseColumnShade(2, true);
    voBrdReplyFormLayout.setUseColumnShade(4, true);
    voBrdReplyFormLayout.setUseColumnShade(6, true);
    voBrdReplyFormLayout.setColumnAutoSizing(0, true);
    voBrdReplyFormLayout.setColumnAutoSizing(2, true);
    voBrdReplyFormLayout.setColumnAutoSizing(4, true);
    voBrdReplyFormLayout.setColumnAutoSizing(6, true);
    voBrdReplyFormLayout.setRows(vaSetRows);
    voBrdReplyFormLayout.setRowVisible(1, false);
    voBrdReplyFormLayout.setRowAutoSizing(3, true);
    voBrdReplyFormLayout.setRowAutoSizing(4, true);
    voBrdReplyFormLayout.setRowAutoSizing(5, true);
    
    vcBrdReplyForm.setLayout(voBrdReplyFormLayout);
    (function(container) {
        var output_4 = new cpr.controls.Output("optReplyBrdSeq");
        output_4.value = "답글 순번";
        output_4.style.setClasses(["label"]);
        container.addChild(output_4, {
            "colIndex": 0,
            "rowIndex": 0
        });
        var output_5 = new cpr.controls.Output("optReplyBrdSeqVal");
        output_5.fieldLabel = "답글 순번";
        output_5.bind("value").toDataSet(app.lookup("dsBoardDtlReplyList"), "RETE_ESNTAL_NO", vnRowIdx);
        container.addChild(output_5, {
            "colIndex": 1,
            "rowIndex": 0
        });
        var output_6 = new cpr.controls.Output("optReplyWriNm");
        output_6.value = "작성자";
        output_6.style.setClasses(["label"]);
        container.addChild(output_6, {
            "colIndex": 2,
            "rowIndex": 0
        });
        var output_7 = new cpr.controls.Output("optReplyWriNmVal");
        output_7.bind("value").toDataSet(app.lookup("dsBoardDtlReplyList"), "RETE_WRTR_NM", vnRowIdx);
        container.addChild(output_7, {
            "colIndex": 3,
            "rowIndex": 0
        });
        var output_8 = new cpr.controls.Output("optReplyWriDt");
        output_8.value = "작성일자";
        output_8.style.setClasses(["label"]);
        container.addChild(output_8, {
            "colIndex": 4,
            "rowIndex": 0
        });
        var output_9 = new cpr.controls.Output("optReplyWriDtVal");
        output_9.dataType = "date";
        output_9.dateValueFormat = "YYYYMMDDHHmmss";
        output_9.format = "YYYY년 MM월 DD일 HH시 mm분 ss초";
        output_9.bind("value").toDataSet(app.lookup("dsBoardDtlReplyList"), "FRST_REG_DT", vnRowIdx);
        
        if (vsRdcntYn == "Y") { // 조회수 표시여부
            container.addChild(output_9, {
                "colIndex": 5,
                "rowIndex": 0
            });
            
            var vcOptRdCnt = new cpr.controls.Output("optReplyRdCnt");
            vcOptRdCnt.value = "조회수";
            vcOptRdCnt.style.addClass("label");
            
            var vcOptRdCntVal = new cpr.controls.Output("optReplyRdcntVal");
            vcOptRdCntVal.bind("value").toDataSet(app.lookup("dsBoardDtlReplyList"), "RDCNT_NOCS", vnRowIdx);
            vcOptRdCntVal.fieldLabel = "조회수";
            
            container.addChild(vcOptRdCnt, {
                rowIndex: 0,
                colIndex: 6
            });
            container.addChild(vcOptRdCntVal, {
                rowIndex: 0,
                colIndex: 7
            });
            
        } else {
            container.addChild(output_9, {
                "colIndex": 5,
                "rowIndex": 0,
                "colSpan": 3,
                "rowSpan": 1
            });
        }
        
        var output_10 = new cpr.controls.Output("optReplyTit");
        output_10.value = "제목";
        output_10.style.setClasses(["label", "require"]);
        container.addChild(output_10, {
            "colIndex": 0,
            "rowIndex": 1 + maxRowIdx
        });
        var inputBox_1 = new cpr.controls.InputBox("ipbReplyTitle");
        inputBox_1.fieldLabel = "제목";
        inputBox_1.lengthUnit = "utf8";
        inputBox_1.maxLength = 500;
        inputBox_1.userAttr({
            "required": "Y"
        });
        inputBox_1.bind("value").toDataSet(app.lookup("dsBoardDtlReplyList"), "RETE_TTL_NM", vnRowIdx);
        container.addChild(inputBox_1, {
            "colIndex": 1,
            "rowIndex": 1 + maxRowIdx,
            "colSpan": 7,
            "rowSpan": 1
        });
        var output_11 = new cpr.controls.Output("optReplyCont");
        output_11.value = "내용";
        output_11.style.setClasses(["label"]);
        container.addChild(output_11, {
            "colIndex": 0,
            "rowIndex": 2 + maxRowIdx,
            "colSpan": 1,
            "rowSpan": 1
        });
        var group_5 = new cpr.controls.Container("grpReplyCont");
        // Layout
        var formLayout_3 = new cpr.controls.layouts.FormLayout();
        formLayout_3.userResizingMode = "none";
        formLayout_3.horizontalSpacing = "10px";
        formLayout_3.verticalSpacing = "8px";
        formLayout_3.horizontalSeparatorWidth = 1;
        formLayout_3.verticalSeparatorWidth = 1;
        formLayout_3.setColumns(["1fr", "90px", "1fr", "90px", "1fr"]);
        formLayout_3.setUseColumnShade(1, true);
        formLayout_3.setUseColumnShade(3, true);
        formLayout_3.setColumnAutoSizing(1, true);
        formLayout_3.setColumnAutoSizing(3, true);
        formLayout_3.setRows(["1fr", "1fr"]);
        
        if (pbInsert) {
            formLayout_3.setRowVisible(0, false);
        } else {
            formLayout_3.setRowVisible(1, false);
        }
        
        group_5.setLayout(formLayout_3);
        (function(container) {
            var userDefinedControl_1 = new udc.cmn.cmnHtmlEditor("cmnReplyHtmlEditor");
            container.addChild(userDefinedControl_1, {
                "colIndex": 0,
                "rowIndex": 1,
                "colSpan": 5,
                "rowSpan": 1
            });
            var hTMLSnippet_1 = new cpr.controls.HTMLSnippet("hsptReplyCont");
            hTMLSnippet_1.bind("value").toDataSet(app.lookup("dsBoardDtlReplyList"), "RETE_CN", vnRowIdx);
            container.addChild(hTMLSnippet_1, {
                "colIndex": 0,
                "rowIndex": 0,
                "colSpan": 5,
                "rowSpan": 1
            });
        })(group_5);
        container.addChild(group_5, {
            "colIndex": 1,
            "rowIndex": 2 + maxRowIdx,
            "colSpan": 7,
            "rowSpan": 1
        });
        var output_12 = new cpr.controls.Output("optReplyAttch");
        output_12.value = "첨부파일";
        output_12.style.setClasses(["label"]);
        container.addChild(output_12, {
            "colIndex": 0,
            "rowIndex": 3 + maxRowIdx
        });
        var userDefinedControl_2 = new udc.cmn.cmnMultiFileUpload("cmnReplyMultifileupload");
        userDefinedControl_2.bind("atfino").toDataSet(app.lookup("dsBoardDtlReplyList"), "ATFINO", vnRowIdx);
        userDefinedControl_2.bind("limitFileSize").toDataMap(app.lookup("dmBoardInfo"), "ATCMFL_SIZEA_MXMM_SZ");
        container.addChild(userDefinedControl_2, {
            "colIndex": 1,
            "rowIndex": 3 + maxRowIdx,
            "colSpan": 7,
            "rowSpan": 1
        });
    })(vcBrdReplyForm);
    
    /* 상세 컨트롤 삽입 */
    vaDsBrdColDatas.forEach(function(rowData) {
        createBoardCtrl(vcBrdReplyForm, rowData, poRow.getValue("RETE_ESNTAL_NO"));
    });
    
    return vcBrdReplyForm;
}

/**
 * 타이틀 클릭시 컨텐츠 접고 펼치기 기능
 */
function grpTitleClick(e) {
    var vcTitleCtrl = e.control;
    
    contentsExpand(vcTitleCtrl);
}

/**
 * 타이틀 클릭시 컨텐츠 visible 처리(접고 펼치기 기능)
 * @param {#uicontrol} pcGrpTitle 타이틀 그룹
 */
function contentsExpand(pcGrpTitle) {
    /**@type cpr.controls.Container */
    var vcTitleCtrl = pcGrpTitle;
    var vcParents = vcTitleCtrl.getParent();
    var vcGrpConts;
    
    // 상세 컨텐츠 반환 부모그룹에는 무조건 타이틀과 컨텐츠가 한 세트로 구성됨
    var vcGrpConts = vcParents.getChildren().filter(function(ctrl) {
        if (ctrl.id != vcTitleCtrl.id) {
            return vcGrpConts = ctrl;
        }
    });
    
    if (vcGrpConts[0].visible) {
        vcGrpConts[0].visible = false;
    } else {
        vcGrpConts[0].visible = true;
    }
}

/**
 * 답글등록시 입력 폼을 그립니다.
 * @param {Number} pnRowIdx
 */
function drawInsertReplyForm(pnRowIdx) {
    
    var voRow = app.lookup("dsBoardDtlReplyList").getRow(pnRowIdx);
    var vcGrpInsReplyBody = new cpr.controls.Container("grpInsReplyBody");
    
    // Layout
    var voInsReplyLot = new cpr.controls.layouts.VerticalLayout();
    vcGrpInsReplyBody.userData("rowIdx", pnRowIdx);
    vcGrpInsReplyBody.setLayout(voInsReplyLot);
    (function(container) {
        var userDefinedControl_2 = new udc.com.comFormTitle("comReplyTitle");
        userDefinedControl_2.title = "답글 작성";
        container.addChild(userDefinedControl_2, {
            "autoSize": "none",
            "width": "1260px",
            "height": "25px"
        });
        var vcBrdReplyForm = createBoardReplyForm(voRow, true);
        container.addChild(vcBrdReplyForm, {
            "autoSize": "height",
            "width": "1260px",
            "height": "584px"
        });
        
    })(vcGrpInsReplyBody);
    app.lookup("grpData").addChild(vcGrpInsReplyBody, {
        "autoSize": "height",
        "width": "1260px",
        "height": "583px"
    });
}

/**
 * 게시판 상세 컨텐츠 컨트롤 생성
 * @param {cpr.controls.Container} pcGrpCtrl 초기화 그룹 ID
 * @param {Object} poParams 추가 컬럼 param
 * @param {Number} pnReteCd 답글 고유 번호
 * @return {Object} 생성된 컨트롤 및 constraint
 */
function createBoardCtrl(pcGrpCtrl, poParams, pnReteCd) {
    
    var voDsDtlColDataList = app.lookup("dsBoardDtlColDataList");
    
    var vcGrpForm = pcGrpCtrl;
    var voConst = JSON.parse(poParams["COL_PLACEM_INFO_CN"]);
    
    var vnRowIdx = voConst["rowIndex"];
    var vnColIdx = voConst["colIndex"];
    var vsColId = poParams["NTABRD_COL_ESNTAL_ID"];
    var vsBrdTmptSeCd = poParams["NTABRD_TMPT_SE_CD"]; // 게시글 상세입력, 답글 구분코드
    var voDmColData;
    var vbIsTarget = true;
    
    /* 데이터 맵 바인딩 컬럼 추가*/
    if (vsBrdTmptSeCd == "1") { // 상세
        voDmColData = app.lookup("dmColData");
        
        // 기본값 존재시 default value 적용
        if (!ValueUtil.isNull(poParams["COL_BASS_VALUE"])) {
            voDmColData.addColumn(new cpr.data.header.DataHeader(vsColId, "string", poParams["COL_BASS_VALUE"]));
        } else {
            voDmColData.addColumn(new cpr.data.header.DataHeader(vsColId, "string"));
        }
    } else { // 답글
        if (pnReteCd == mnSeltBrdReplySeq) { // 선택된 답글
            voDmColData = app.lookup("dmReplyColData");
            voDmColData.setValue("RETE_ESNTAL_NO", pnReteCd);
            voDmColData.addColumn(new cpr.data.header.DataHeader(vsColId, "string"));
        } else if (ValueUtil.isNull(pnReteCd)) { // 신규 쓰기인경우                 
            voDmColData = app.lookup("dmInsertReplyColData");
            voDmColData.setValue("RETE_ESNTAL_NO", "");
            
            // 기본값 존재시 default value 적용
            if (!ValueUtil.isNull(poParams["COL_BASS_VALUE"])) {
                voDmColData.addColumn(new cpr.data.header.DataHeader(vsColId, "string", poParams["COL_BASS_VALUE"]));
            } else {
                voDmColData.addColumn(new cpr.data.header.DataHeader(vsColId, "string"));
            }
        } else {
            vbIsTarget = false;
        }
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
            vcCtrl = new cpr.controls.CheckBoxGroup();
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
    if (vbIsTarget) { // 기본상세, 타겟 답글이 있는경우
        vcCtrl.bind("value").toDataMap(voDmColData, vsColId);
    } else {
        var voRow = voDsDtlColDataList.findFirstRow("RETE_ESNTAL_NO =='" + pnReteCd + "' && NTABRD_COL_ESNTAL_ID =='" + vsColId + "'");
        if (voRow) {
            vcCtrl.bind("value").toDataSet(voDsDtlColDataList, "NTABRD_COL_CN", voRow.getIndex());
        }
    }
    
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
        vcLabelCtrl.style.setClasses(["label"]);
    }
    
    /* 컨트롤 삽입 */
    vcGrpForm.addChild(vcLabelCtrl, voLabelConst);
    vcGrpForm.addChild(vcCtrl, voConst);
    vcGrpForm.redraw();
    
}

/**
 * 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _isModified() {
    
    var voDsBrdDtlList, vcHtmlEdit, vcFile, vsBeforeCont;
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var vbIsModified = false;
    
    if (mnSeltBrdReplySeq == "0") {
        voDsBrdDtlList = app.lookup("dsBoardDtlList");
        vcHtmlEdit = app.lookup("cmnHtmlEditor");
        vcFile = app.lookup("cmnMultifileupload");
        vsBeforeCont = voDsBrdDtlList.getValue(0, "BBSCTT_CN");
        
    } else {
        var vcBody = getTargetCtrl("body");
        voDsBrdDtlList = app.lookup("dsBoardDtlReplyList");
        vcHtmlEdit = getTargetCtrl("editer");
        vcFile = getTargetCtrl("file");
        
        var vnRowIdx = voDsBrdDtlList.findFirstRow("RETE_ESNTAL_NO == '" + mnSeltBrdReplySeq + "'").getIndex();
        vsBeforeCont = voDsBrdDtlList.getValue(vnRowIdx, "RETE_CN");
    }
    
    var vsContent = vcHtmlEdit.getValue();
    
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
        
        // 게시판 정보 데이터로 기본 게시글 상세화면을 그립니다.
        if (!ValueUtil.isNull(e.newValue["dsColList"])) {
            
            e.newValue["dsColList"].copyToDataSet(app.lookup("dsBoardColList"));
            drawBoardDtlForm();
        }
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
    
    selectMdiItem();
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick( /* cpr.events.CMouseEvent */ e) {
    
    // TODO 권한 처리    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        
        if (mnSeltBrdReplySeq == 0) { // 기본 게시글 삭제
            var voDsBrdDtlList = app.lookup("dsBoardDtlList");
            voDsBrdDtlList.deleteRow(0);
            
        } else { // 답글
            var voDsBrdDtlReplyList = app.lookup("dsBoardDtlReplyList");
            var vnSeleIdx = voDsBrdDtlReplyList.findFirstRow("RETE_ESNTAL_NO =='" + mnSeltBrdReplySeq + "'").getIndex();
            voDsBrdDtlReplyList.deleteRow(vnSeleIdx);
        }
        
        // 저장
        doSave("DELETE");
    });
}

/*
 * "저장" 버튼(btnUpdAdd4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    
    var vcFld;
    
    if (mnSeltBrdReplySeq == 0) { // 기본 게시글
        
        vcFld = app.lookup("cmnMultifileupload");
        
        var vcHtmlEdit = app.lookup("cmnHtmlEditor");
        var vsContent = vcHtmlEdit.getValue();
        
        util.DataSet.setValue(app, "dsBoardDtlList", 0, "BBSCTT_CN", vsContent);
        
        if (vsContent.length > 20008) {
            util.Msg.alert(app, "내용은 최대 20,000자 까지 입력 가능합니다.\n (현재 글자수: " + (vsContent.length - 8) + "자)");
            return false;
        }
        
        // 변경사항 체크
        if (!_isModified()) {
            util.Msg.alert(app, "INF-M006");
            return false;
        }
        
        // 유효성 체크
        if (!util.validate(app, "grpBoardDtl")) return false;
        
    } else { // 답글
        var vcBody = getTargetCtrl("body");
        vcFld = getTargetCtrl("file");
        var vcHtmlEdit = getTargetCtrl("editer");
        var vsContent = vcHtmlEdit.getValue();
        
        var vnSeleIdx = app.lookup("dsBoardDtlReplyList").findFirstRow("RETE_ESNTAL_NO =='" + mnSeltBrdReplySeq + "'").getIndex();
        util.DataSet.setValue(app, "dsBoardDtlReplyList", vnSeleIdx, "RETE_CN", vsContent);
        
        if (vsContent.length > 20008) {
            util.Msg.alert(app, "내용은 최대 20,000자 까지 입력 가능합니다.\n (현재 글자수: " + (vsContent.length - 8) + "자)");
            return false;
        }
        
        // 변경사항 체크
        if (!_isModified()) {
            util.Msg.alert(app, "INF-M006");
            return false;
        }
        
        // 유효성 체크
        if (!util.validate(app, vcBody.id)) return false;
    }
    
    vcFld.send(doSave);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick( /* cpr.events.CMouseEvent */ e) {
    
    setBoardContentsCrud("UPDATE");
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
    
    if (vsColNm == "BBSCTT_ESNTAL_NO") return;
    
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
            "NTABRD_COL_CN": vsNewVal
        }
        voDsBrdDtlColDataList.addRowData(rowData);
    }
}

/*
 * 데이터맵에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue
 */
function onDmReplyColDataUpdate(e) {
    var dmReplyColData = e.control;
    var vsColNm = e.columnName;
    var vsNewVal = e.currentValue;
    
    if (vsColNm == "RETE_ESNTAL_NO" || vsColNm == "BBSCTT_ESNTAL_NO") return;
    
    var vnReteNo = dmReplyColData.getValue("RETE_ESNTAL_NO");
    
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var vnRow = voDsBrdDtlColDataList.findFirstRow("RETE_ESNTAL_NO == '" + vnReteNo + "'&& NTABRD_COL_ESNTAL_ID == '" + vsColNm + "'");
    
    /* 추가 컬럼 데이터 삽입*/
    if (vnRow) {
        var vnRowIdx = vnRow.getIndex();
        voDsBrdDtlColDataList.setValue(vnRowIdx, "NTABRD_COL_CN", vsNewVal);
        
    } else {
        var rowData = {
            "NTABRD_ESNTAL_NO": msBrdId,
            "BBSCTT_ESNTAL_NO": mnBrdSeq,
            "RETE_ESNTAL_NO": vnReteNo,
            "NTABRD_COL_ESNTAL_ID": vsColNm,
            "NTABRD_COL_CN": vsNewVal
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
    var vsEditVal = app.lookup("cmnHtmlEditor").getValue();
    var vcFld = app.lookup("cmnMultifileupload");
    var vbIsModified = false;
    
    if (msBrdDtlType == "CREATE") { // 신규등록
        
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
                voDsBrdDtlList.revert();
                voDsBrdDtlColDataList.revert();
                
                selectMdiItem();
            });
        } else {
            selectMdiItem();
        }
        
    } else { //수정 상태일때
        
        vbIsModified = _isModified();
        
        if (mnSeltBrdReplySeq == "0" && vbIsModified) { // 메인 게시글
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                // 데이터 셋 초기값 전환
                voDsBrdDtlList.revert();
                voDsBrdDtlColDataList.revert();
                vcFld.getFiles();
                
                var voDmColData = app.lookup("dmColData");
                
                // 바인딩된 데이터맵 초기화
                voDmColData.getHeaders().forEach(function(dataHdr) {
                    var vsColNm = dataHdr.getName();
                    var vsOriGinVal = dataHdr.userAttr("originVal");
                    voDmColData.setValue(vsColNm, vsOriGinVal);
                });
                
                util.Control.redraw(app, "grpBoardDtl");
                
                setBoardContentsCrud("READ");
            });
        } else if (mnSeltBrdReplySeq != "0" && vbIsModified) { // 답글 게시글
            util.Msg.confirm(app, "CRM-M003", app.lookup("grpBoardDtl").fieldLabel, function() {
                
                // 데이터 셋 초기값 전환
                app.lookup("dsBoardDtlReplyList").revert();
                voDsBrdDtlColDataList.revert();
                getTargetCtrl("file").getFiles();
                
                var voDmReplyColData = app.lookup("dmReplyColData");
                
                // 바인딩된 데이터맵 초기화
                voDmReplyColData.getHeaders().forEach(function(dataHdr) {
                    var vsColNm = dataHdr.getName();
                    var vsOriGinVal = dataHdr.userAttr("originVal");
                    voDmReplyColData.setValue(vsColNm, vsOriGinVal);
                });
                
                util.Control.redraw(app, "grpData");
                
                setBoardContentsCrud("READ");
            });
        } else {
            setBoardContentsCrud("READ");
        }
    }
}

/*
 * "답글쓰기" 버튼(btnReply)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReplyClick(e) {
    var btnReply = e.control;
    var voDsBrdDtlReplyList = app.lookup("dsBoardDtlReplyList");
    
    // 신규행 추가
    var voRow = voDsBrdDtlReplyList.addRowData({
        NTABRD_ESNTAL_NO: msBrdId,
        BBSCTT_ESNTAL_NO: mnBrdSeq,
        RETE_WRTR_ID: util.DataMap.getValue(app, "dmUserInfo", "USER_ID"),
        RETE_WRTR_NM: util.DataMap.getValue(app, "dmUserInfo", "USER_NM"),
        RDCNT_NOCS: "0",
        FRST_REG_DT: moment().format("YYYYMMDDHHmmss")
    });
    
    var vnRowIdx = voRow.getIndex();
    
    /* 답글쓰기 그리기 */
    drawInsertReplyForm(vnRowIdx);
    
    /* 답글 쓰기시 버튼 동작 */
    util.Control.setVisible(app, false, ["btnRestore", "btnSave", "btnDelete", "btnUpdate", "btnReply"]);
    util.Control.setVisible(app, true, ["btnReplySave", "btnReplyRestore"]);
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        // 답글쓰기가 생성되는 스크롤 최하단으로 이동
        var vcContainer = app.getContainer();
        var vnContPaneHeight = vcContainer.getContentPaneRect().height;
        var vnActaulHeihgt = vcContainer.getActualRect().height;
        var vnViewTop = vnContPaneHeight - vnActaulHeihgt;
        
        vcContainer.scrollTo(0, vnViewTop);
    });
}

/*
 * 그룹에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrpDtlTitleClick(e) {
    var grpDtlTitle = e.control;
    
    contentsExpand(grpDtlTitle);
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

/*
 * "답글저장" 버튼(btnReplySave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReplySaveClick(e) {
    var btnReplySave = e.control;
    
    // 답글쓰기시 생성한 body 아이디로 가져와 타겟을 설정합니다.
    /** @type cpr.controls.Container */
    var vcInsReplyBody = app.lookup("grpData").getChild("grpInsReplyBody");
    var vnTargetRowIdx = vcInsReplyBody.userData("rowIdx");
    var vcFld = null;
    var vcEditor = null;
    
    vcInsReplyBody.getAllRecursiveChildren().forEach(function(ctrl) {
        if (ctrl.type == "udc.cmn.cmnMultiFileUpload") {
            vcFld = ctrl;
        } else if (ctrl.type == "udc.cmn.cmnHtmlEditor") {
            vcEditor = ctrl;
        }
    });
    
    // 답글 쓰기시 변경사항 유무는 판단할 필요가 없으므로 유효성 체크만 진행함    
    if (!util.validate(app, "grpInsReplyBody")) return false;
    
    var vsInsContent = vcEditor.getValue();
    
    if (vsInsContent.length > 20008) {
        util.Msg.alert(app, "INF-M000", "내용은 최대 20,000자 까지 입력 가능합니다.");
        return false;
    }
    util.DataSet.setValue(app, "dsBoardDtlReplyList", vnTargetRowIdx, "RETE_CN", vsInsContent);
    
    //TODO 변경된 파일처리 구조 개발후 적용 파일 및 데이터 저장
    vcFld.send(doSave);
    
}

/*
 * "답글취소" 버튼(btnReplyRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReplyRestoreClick(e) {
    var btnReplyRestore = e.control;
    
    // 답글 쓰기 항목 제거
    var vcInsReplyBody = app.lookup("grpData").getChild("grpInsReplyBody");
    app.lookup("grpData").removeChild(vcInsReplyBody, true);
    
    app.lookup("dsBoardDtlReplyList").revert();
    
    setBoardContentsCrud("READ");
    
    cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
        // 답글쓰기가 삭제되면 최상단으로 스크롤 이동        
        app.getContainer().scrollTo(0, 0);
    });
}

/*
 * 데이터맵에서 update 이벤트 발생 시 호출.
 * 데이터가 수정되는 경우 발생하는 이벤트. 발생 메소드 : setValue
 */
function onDmInsertReplyColDataUpdate(e) {
    var dmInsertReplyColData = e.control;
    var dmReplyColData = e.control;
    var vsColNm = e.columnName;
    var vsNewVal = e.currentValue;
    
    if (vsColNm == "RETE_ESNTAL_NO" || vsColNm == "BBSCTT_ESNTAL_NO") return;
    
    var vnReteNo = dmReplyColData.getValue("RETE_ESNTAL_NO");
    
    var voDsBrdDtlColDataList = app.lookup("dsBoardDtlColDataList");
    var vnRow = voDsBrdDtlColDataList.findFirstRow("RETE_ESNTAL_NO == '" + vnReteNo + "'&& NTABRD_COL_ESNTAL_ID == '" + vsColNm + "'");
    
    /* 추가 컬럼 데이터 삽입*/
    if (vnRow) {
        var vnRowIdx = vnRow.getIndex();
        voDsBrdDtlColDataList.setValue(vnRowIdx, "NTABRD_COL_CN", vsNewVal);
        
    } else {
        var rowData = {
            "NTABRD_ESNTAL_NO": msBrdId,
            "BBSCTT_ESNTAL_NO": mnBrdSeq,
            "RETE_ESNTAL_NO": vnReteNo,
            "NTABRD_COL_ESNTAL_ID": vsColNm,
            "NTABRD_COL_CN": vsNewVal
        }
        voDsBrdDtlColDataList.addRowData(rowData);
    }
}