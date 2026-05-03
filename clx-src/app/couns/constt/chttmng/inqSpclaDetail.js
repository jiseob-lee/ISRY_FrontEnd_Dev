/************************************************
 * @파일명 : noticeBoardDetail.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 25. 오후 2:36:05
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-07
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var msBrdDtlType = "READ";
var chattYn = false; // 저장여부

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var user = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    //console.log("dmDtlParam : ", app.lookup("dmDtlParam").getDatas());
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        // 타이틀을 제외한 댓글항목 초기화
        var vcGrpCmtList = app.lookup("grp4");
        vcGrpCmtList.getChildren().forEach(function(ctrl) {
            if (ctrl.type != "udc.com.comFormTitle") {
                vcGrpCmtList.removeChild(ctrl, true);
            }
        });
        
        if (pbSuccess) {
            var voDsBoardList = app.lookup("dsBoardList");
            var count = voDsBoardList.getRowCount();
            var container = app.lookup("grp4");
            
            if (count == 0) {
                if (psStatus == "DELETE") {
                    // 삭제 후 count가 0이면 목록으로 이동 - 임시로 막음 추후 필요 시 주석해제하면 동작함
                    //                    mbIsSave = true;                
                    //                    var voHostApp = app.getHostAppInstance();
                    //                    if (voHostApp.hasAppMethod("selectMdiItem")) {
                    //                        voHostApp.callAppMethod("selectMdiItem", 1, mbIsSave);
                    //                    }    
                }
                
            } else {
                
                // 채팅내역 상세에서 메뉴 실행한 경우 고객아이디, 고객명, 아이피  전달받은 값 유지함 
                if (!chattYn) {
                    // 조회된 데이터 있는 경우 0번째 고객 정보를 화면에 셋팅한다.
                    app.lookup("ipbClienaIndvIdntfcNo").putValue(voDsBoardList.getValue(0, "CLIENA_ID")); // 내담자아이디
                    app.lookup("ipbClienaNm").putValue(voDsBoardList.getValue(0, "CLIENA_NM_ENCPT")); // 내담자명
                    app.lookup("ipbCntnIpAddr").putValue(voDsBoardList.getValue(0, "CNTN_IP_ADDR")); // 접속아이피주소
                }
                
                for (var i = 0; i < count; i++) {
                    var group_12 = new cpr.controls.Container("grp4" + i);
                    group_12.style.setClasses(["form-box"]);
                    
                    // Layout
                    var formLayout_8 = new cpr.controls.layouts.FormLayout();
                    formLayout_8.scrollable = false;
                    formLayout_8.topMargin = "4px";
                    formLayout_8.rightMargin = "5px";
                    formLayout_8.bottomMargin = "4px";
                    formLayout_8.leftMargin = "5px";
                    formLayout_8.horizontalSpacing = "10px";
                    formLayout_8.verticalSpacing = "8px";
                    formLayout_8.horizontalSeparatorWidth = 1;
                    formLayout_8.verticalSeparatorWidth = 1;
                    formLayout_8.setColumns(["100px", "1fr", "80px"]);
                    formLayout_8.setColumnAutoSizing(0, true);
                    formLayout_8.setUseColumnShade(0, true);
                    formLayout_8.setRows(["1fr", "25px"]);
                    formLayout_8.setRowAutoSizing(0, true);
                    
                    //formLayout_8.setCustomColumnShade(0, true);                                                                                                    
                    group_12.setLayout(formLayout_8);
                    container.addChild(group_12, {
                        "autoSize": "width",
                        "width": "1260px",
                        "height": "1fr"
                    });
                    
                    var output_15 = new cpr.controls.Output("opt3" + i);
                    output_15.style.setClasses(["label"]);
                    output_15.bind("value").toDataSet(voDsBoardList, "NM_DT", i);
                    output_15.style.css("text-align", "center");
                    group_12.addChild(output_15, {
                        "colIndex": 0,
                        "rowIndex": 0,
                        "horizontalAlign": "center",
                        "width": "150px"
                    });
                    
                    var output_16 = new cpr.controls.Output("opt4" + i);
                    output_16.style.setClasses(["label"]);
                    output_16.value = "내담자 IP";
                    
                    group_12.addChild(output_16, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "horizontalAlign": "center",
                        "width": "150px"
                    });
                    
                    var input_1 = new cpr.controls.InputBox("ipb5" + i);
                    input_1.readOnly = true;
                    input_1.style.setClasses(["label"]);
                    input_1.bind("value").toDataSet(voDsBoardList, "CNTN_IP_ADDR", i);
                    group_12.addChild(input_1, {
                        "colIndex": 1,
                        "rowIndex": 1,
                        "width": "150px"
                    });
                    
                    var textArea_2 = new udc.cmn.cmnAutoHeightTextArea("txa2" + i);
                    textArea_2.readOnly = true;
                    textArea_2.maxLength = 63000;
                    textArea_2.bind("value").toDataSet(voDsBoardList, "DSCSN_DTL_CN", i);
                    
                    group_12.addChild(textArea_2, {
                        "colIndex": 1,
                        "rowIndex": 0
                        
                    });
                    
                    var group_13 = new cpr.controls.Container("grp5" + i);
                    // Layout
                    var formLayout_9 = new cpr.controls.layouts.FormLayout();
                    formLayout_9.scrollable = false;
                    formLayout_9.setColumns(["1fr"]);
                    formLayout_9.setRows(["1fr", "28px", "28px", "1fr"]);
                    group_13.setLayout(formLayout_9);
                    group_12.addChild(group_13, {
                        "colIndex": 2,
                        "rowIndex": 0
                    });
                    
                    // 삭제버튼 셋팅
                    var button_7 = new cpr.controls.Button("btnDelete2" + i);
                    button_7.value = "삭제";
                    button_7.userData("idx", i); // 인덱스
                    button_7.userData("btnDeleteId", button_7.id); // 객체id
                    button_7.userData("clienaId", voDsBoardList.getValue(i, "CLIENA_ID")); // 내담자아이디
                    button_7.userData("clienaNmEncpt", voDsBoardList.getValue(i, "CLIENA_NM_ENCPT")); // 내담자명암호화
                    button_7.userData("dscsnDtlCn", voDsBoardList.getValue(i, "DSCSN_DTL_CN")); // 상담상세내용
                    button_7.userData("cnsltntId", voDsBoardList.getValue(i, "CNSLTNT_ID")); // 상담사아이디
                    button_7.userData("cntnIpAddr", voDsBoardList.getValue(i, "CNTN_IP_ADDR")); // 접속아이피주소
                    button_7.userData("spclaMngTrprSn", voDsBoardList.getValue(i, "SPCLA_MNG_TRPR_SN")); // 특별관리대상자일련번호
                    button_7.iconAlign = "left";
                    button_7.style.setClasses(["btn-gray"]);
                    if (typeof onBtnDelete2Click == "function") {
                        button_7.addEventListener("click", onBtnDelete2Click);
                    }
                    group_13.addChild(button_7, {
                        "colIndex": 0,
                        "rowIndex": 2,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height": 25
                    });
                    
                    // 수정버튼 셋팅
                    var button_6 = new cpr.controls.Button("btnRevise2" + i);
                    button_6.value = "수정";
                    button_6.userData("idx", i);
                    button_6.userData("ipbId", input_1.id); // 내담자ip인풋박스
                    button_6.userData("tx", textArea_2.id); // 
                    button_6.userData("revise2", button_6.id);
                    button_6.userData("btnDelete2", button_7.id);
                    button_6.userData("clienaId", voDsBoardList.getValue(i, "CLIENA_ID")); // 내담자아이디
                    button_6.userData("clienaNmEncpt", voDsBoardList.getValue(i, "CLIENA_NM_ENCPT")); // 내담자명암호화
                    button_6.userData("dscsnDtlCn", voDsBoardList.getValue(i, "DSCSN_DTL_CN")); // 상담상세내용
                    button_6.userData("cnsltntId", voDsBoardList.getValue(i, "CNSLTNT_ID")); // 상담사아이디
                    button_6.userData("cntnIpAddr", voDsBoardList.getValue(i, "CNTN_IP_ADDR")); // 접속아이피주소
                    button_6.userData("spclaMngTrprSn", voDsBoardList.getValue(i, "SPCLA_MNG_TRPR_SN")); // 특별관리대상자일련번호
                    button_6.style.setClasses(["btn-primary"]);
                    if (typeof onBtnRevise2Click == "function") {
                        button_6.addEventListener("click", onBtnRevise2Click);
                    }
                    group_13.addChild(button_6, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height": 25
                    });
                    
                    button_7.userData("btnReviseId", button_6.id);
                    
                    var rgtrId = button_7.userData("cnsltntId");
                    var logId = user["USER_ID"];
                    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
                    
                    // 그룹권한구분코드 340(기관-담당자)
                    if (rgtrId == logId || userGroupAuthrt != 340) {
                        button_7.enabled = true;
                        button_6.enabled = true;
                    } else {
                        button_7.enabled = false;
                        button_6.enabled = false;
                    }
                } // end for 
            } // end else
            
            // TODO 권한 처리 필요            
            app.lookup("grpData").redraw();
            
            setDtlCrud("READ");
            
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
    });
};

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "CREATE") {
        voDsBrdDtlList.clear();
        voDsBrdDtlList.insertRowData(0, true, poData);
        
    } else if (psType == "READ") {
        doDtlList();
    } else if (psType == "chatt") {
        
        chattYn = true;
        
        util.Control.setVisible(app, false, "btnSave");
        util.Control.setVisible(app, false, "btnList");
        
        app.lookup("ipbClienaIndvIdntfcNo").putValue(poData["CLIENA_ID"]);
        app.lookup("ipbClienaNm").putValue(poData["CLIENA_NM_ENCPT"]);
        app.lookup("ipbCntnIpAddr").putValue(poData["CNTN_IP_ADDR"]);
        
        doDtlList(psType);
    }
    
    setDtlCrud(psType);
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    // noting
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
 * 변경사항을 체크합니다.
 * @return {Boolean} 변경유무
 */
function _isModified() {
    
    var voDsBrdDtlList = app.lookup("dsBoardList");
    
    var vsBeforeCont = voDsBrdDtlList.getValue(0, "DSCSN_DTL_CN");
    
    var vbIsModified = false;
    
    if (voDsBrdDtlList.isModified()) {
        vbIsModified = true;
    }
    
    return vbIsModified;
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var voInitValue = app.getHostProperty("initValue");
    
    //console.log(voInitValue);
    
    if (voInitValue != null && voInitValue != "") {
        if (voInitValue["chattYn"]) {
            setDtlData("chatt", voInitValue["data"]);
        }
    }
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    
    var voDsBrdDtlList = app.lookup("dsBoardList");
    
    if (msBrdDtlType == "READ") {
        selectMdiListItem();
    } else {
        // 목록전환시 유효성 처리                
        if (_isModified()) {
            //util.Msg.confirm(app, "CRM-M003", app.lookup("grpData").fieldLabel, function() {
            selectMdiListItem();
            //});
        } else {
            selectMdiListItem();
        }
    }
}

/*
 * "삭제" 버튼(btnDelete2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDelete2Click(e) {
    var btnDelete2 = e.control;
    var logId = util.Auth.getUserInfo(app, "USER_ID"); // 로그인유저 아이디   
    
    var btnDeleteId = btnDelete2.userData("btnDeleteId"); // 삭제 버튼id
    var reviseId = btnDelete2.userData("btnReviseId"); // 수정버튼 아이디    
    var idx = btnDelete2.userData("idx"); // 순서                    
    var clienaId = btnDelete2.userData("clienaId"); // 내담자 아이디
    var clienaNmEncpt = btnDelete2.userData("clienaNmEncpt"); // 내담자명암호화    
    var tx = btnDelete2.userData("tx"); // 댓글내용
    var ipbId = btnDelete2.userData("ipbId"); // 내담자접속아이피주소 아이디
    var spclaMngTrprSn = btnDelete2.userData("spclaMngTrprSn"); // 특별관리대상자일련번호
    var cnsltntId = btnDelete2.userData("cnsltntId"); // 상담원아이디
    
    if (cnsltntId != logId) {
        util.Msg.alert(app, "삭제권한이 없습니다.");
        return false;
    }
    
    if (btnDelete2.value == "삭제") {
        util.Msg.confirm(app, "CRM-M002", null, function() {
            util.DataSet.deleteRow(app, "dsBoardList", idx);
            util.Submit.send(app, "subDtlSave", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("DELETE");
                }
            });
        });
        app.lookup("grp1").redraw();
    } else {
        util.Control.setReadOnly(app, true, tx);
        util.Control.setValue(app, reviseId, "수정");
        util.Control.setValue(app, btnDeleteId, "삭제");
    }
    
}

/*
 * "수정" 버튼(btnRevise2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRevise2Click(e) {
    var btnRevise2 = e.control;
    var logId = util.Auth.getUserInfo(app, "USER_ID"); // 로그인유저 아이디        
    var revise2 = btnRevise2.userData("revise2"); // 수정, 저장 버튼 아이디    
    var idx = btnRevise2.userData("idx"); // 순서                    
    var clienaId = btnRevise2.userData("clienaId"); // 내담자 아이디
    var clienaNmEncpt = btnRevise2.userData("clienaNmEncpt"); // 내담자명암호화    
    var tx = btnRevise2.userData("tx"); // 댓글내용
    var ipbId = btnRevise2.userData("ipbId"); // 내담자접속아이피주소 아이디
    var spclaMngTrprSn = btnRevise2.userData("spclaMngTrprSn"); // 특별관리대상자일련번호    
    var delId = btnRevise2.userData("btnDelete2"); // 삭제 버튼id
    var cnsltntId = btnRevise2.userData("cnsltntId"); // 상담원아이디
    
    if (btnRevise2.value == "저장") {
        var dscsnDtlCn = app.lookup(tx).value;
        var cntnIpAddr = app.lookup(ipbId).value;
        
        util.DataSet.setValue(app, "dsBoardList", idx, "SPCLA_MNG_TRPR_SN", spclaMngTrprSn); // 특별관리대상자일련번호
        util.DataSet.setValue(app, "dsBoardList", idx, "CLIENA_ID", clienaId); // 내담자아이디
        util.DataSet.setValue(app, "dsBoardList", idx, "CLIENA_NM_ENCPT", clienaNmEncpt); // 내담자명암호화
        util.DataSet.setValue(app, "dsBoardList", idx, "DSCSN_DTL_CN", dscsnDtlCn); // 상담상세내용(댓글내용)
        util.DataSet.setValue(app, "dsBoardList", idx, "CNTN_IP_ADDR", cntnIpAddr); // 접속아이피주소(내담자)
        util.DataSet.setValue(app, "dsBoardList", idx, "CNSLTNT_ID", logId); // 상담사아이디
        
        // 저장 서브미션 호출
        util.Submit.send(app, "subDtlSave", function(pbSuccess) {
            if (pbSuccess) {
                var resSpclaMngTrprSn = app.lookup("subDtlSave").getMetadata("SPCLA_MNG_TRPR_SN");
                util.DataMap.setValue(app, "dmDtlParam", "SPCLA_MNG_TRPR_SN", resSpclaMngTrprSn);
                util.Control.setValue(app, delId, "삭제");
                util.Control.setValue(app, revise2, "수정");
                util.Control.setReadOnly(app, true, tx);
                doDtlList();
            }
        });
    } else {
        //util.Control.setReadOnly(app, false, ipbId); // 내담자ip
        util.Control.setReadOnly(app, false, tx);
        util.Control.setValue(app, revise2, "저장");
        util.Control.setValue(app, "btnDelete2" + idx, "취소");
        util.Control.setFocus(app, tx);
    }
    
}

/*
 * "저장" 버튼(btnClienaIndvIdntfcNo2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClienaIndvIdntfcNo2Click(e) {
    var btnClienaIndvIdntfcNo2 = e.control;
    var clienaId = app.lookup("ipbClienaIndvIdntfcNo").value; // 내담자아이디
    var clienaNmEncpt = app.lookup("ipbClienaNm").value; // 내담자명
    var cntnIpAddr = app.lookup("ipbCntnIpAddr").value; // 접속아이피주소
    var rplyContent = app.lookup("txa1").value; // 내용
    var cnsltntId = util.Auth.getUserInfo(app, "USER_ID"); // 상담원 아이디
    
    if (clienaId == null || clienaId == "") {
        util.Msg.alert(app, "내담자 아이디를 입력해주세요", "내담자아이디입력");
        return false;
        
    }
    
    if (clienaNmEncpt == null || clienaNmEncpt == "") {
        util.Msg.alert(app, "내담자명을 입력해주세요", "내담자명입력");
        return false;
        
    }
    
    //    if(cntnIpAddr == null || cntnIpAddr == ""){
    //        util.Msg.alert(app, "내담자아이피를 입력해주세요", "내담자아이피입력");
    //        return false;
    //        
    //    }
    
    if (rplyContent == null || rplyContent == "") {
        util.Msg.alert(app, "내용을 입력해주세요", "내용입력");
        return false;
        
    }
    
    // 저장 데이터 셋 set
    app.lookup("dsBoardList").clear();
    app.lookup("dsBoardList").addRow();
    util.DataSet.setValue(app, "dsBoardList", 0, "CLIENA_ID", clienaId); // 내담자아이디
    util.DataSet.setValue(app, "dsBoardList", 0, "CLIENA_NM_ENCPT", clienaNmEncpt); // 내담자명
    util.DataSet.setValue(app, "dsBoardList", 0, "CNTN_IP_ADDR", cntnIpAddr); // 접속아이피주소(내담자)
    util.DataSet.setValue(app, "dsBoardList", 0, "DSCSN_DTL_CN", rplyContent); // 상담상세내용(댓글내용)
    util.DataSet.setValue(app, "dsBoardList", 0, "CNSLTNT_ID", cnsltntId); // 상담원아이디
    
    // 저장 후 조회 되도록 데이터 맵 set
    util.DataMap.setValue(app, "dmDtlParam", "CLIENA_ID", clienaId);
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDtlSave", function(pbSuccess) {
        if (pbSuccess) {
            doDtlList();
        }
    });
}

/*
 * "내담자 검색" 버튼(btnClienaIndvIdntfcNo)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClienaIndvIdntfcNoClick(e) {
    var btnClienaIndvIdntfcNo = e.control;
    var detailUrl = "app/itgcms/syscmmn/popup/ClientSingle";
    var detailTitle = "내담자 목록";
    /**
     * 내담자목록 팝업 호출
     */
    
    util.Dialog.open(app, detailUrl, detailTitle, 1200, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        if (!ValueUtil.isNull(returnValue)) {
            app.lookup("ipbClienaIndvIdntfcNo").putValue(returnValue.getValue("USER_ID"));
            app.lookup("ipbClienaNm").putValue(returnValue.getValue("FLNM"));
            app.lookup("grp2").redraw();
        }
    });
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    app.close(true);
}

/*
 * "댓글 저장" 버튼(btnComtSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnComtSaveClick(e) {
    var btnComtSave = e.control;
    var btnClienaIndvIdntfcNo2 = e.control;
    var clienaId = app.lookup("ipbClienaIndvIdntfcNo").value; // 내담자아이디
    var clienaNmEncpt = app.lookup("ipbClienaNm").value; // 내담자명
    var cntnIpAddr = app.lookup("ipbCntnIpAddr").value; // 접속아이피주소
    var rplyContent = app.lookup("txa1").value; // 내용
    var cnsltntId = util.Auth.getUserInfo(app, "USER_ID"); // 상담원 아이디
    
    if (clienaId == null || clienaId == "") {
        util.Msg.alert(app, "내담자 아이디를 입력해주세요", "내담자아이디입력");
        return false;
        
    }
    
    if (clienaNmEncpt == null || clienaNmEncpt == "") {
        util.Msg.alert(app, "내담자명을 입력해주세요", "내담자명입력");
        return false;
        
    }
    
    //    if(cntnIpAddr == null || cntnIpAddr == ""){
    //        util.Msg.alert(app, "내담자아이피를 입력해주세요", "내담자아이피입력");
    //        return false;
    //        
    //    }
    
    if (rplyContent == null || rplyContent == "") {
        util.Msg.alert(app, "내용을 입력해주세요", "내용입력");
        return false;
        
    }
    
    // 저장 데이터 셋 set
    app.lookup("dsBoardList").clear();
    app.lookup("dsBoardList").addRow();
    util.DataSet.setValue(app, "dsBoardList", 0, "CLIENA_ID", clienaId); // 내담자아이디
    util.DataSet.setValue(app, "dsBoardList", 0, "CLIENA_NM_ENCPT", clienaNmEncpt); // 내담자명
    util.DataSet.setValue(app, "dsBoardList", 0, "CNTN_IP_ADDR", cntnIpAddr); // 접속아이피주소(내담자)
    util.DataSet.setValue(app, "dsBoardList", 0, "DSCSN_DTL_CN", rplyContent); // 상담상세내용(댓글내용)
    util.DataSet.setValue(app, "dsBoardList", 0, "CNSLTNT_ID", cnsltntId); // 상담원아이디
    
    // 저장 후 조회 되도록 데이터 맵 set
    util.DataMap.setValue(app, "dmDtlParam", "CLIENA_ID", clienaId);
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subDtlSave", function(pbSuccess) {
        if (pbSuccess) {
            doDtlList();
        }
    });
}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    // 내담자 이름 저장 서브미션 호출
    util.Submit.send(app, "clienNameSave", function(pbSuccess){
    	if (pbSuccess) {
            //갱신된 데이터가 조회되었습니다.
            util.Msg.notify(app, "INF-M005");
        }
    });
}
