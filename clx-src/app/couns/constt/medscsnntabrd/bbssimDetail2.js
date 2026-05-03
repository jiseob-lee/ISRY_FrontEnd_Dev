/************************************************
 * @파일명 : bbssimDetail.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 4. 27. 오후 4:19:01
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Cha.Yoon.Hee
 * - 디자인 : lee.sangtek 2022-06-09
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var mbIsSave = false; // 저장여부
var oBbscttTypeSeCd = ""; //게시글유형구분코드

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var user = userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData.BBSCTT_ESNTAL_NO) {
        util.Msg.alert(app, "데이터가 존재하지 않습니다. 관리자에게 문의하세요.", null, function() {
        
            // 목록 페이지로 이동
        }, "안내");
    } else {
        voDmDtlParma.build(poData);
        
        // CRUD에 따른 화면 구성 함수
        setDtlCrud(psType);
        
        // 공통 함수 호출 서브미션
        util.Submit.send(app, "subOnload", function() {
            var rplyNo = voDmDtlParma.getValue("BBSCTT_ESNTAL_NO");
            var rplyCd = voDmDtlParma.getValue("BBSCTT_TYPE_SE_CD");
            
            oBbscttTypeSeCd = rplyCd;
            
            util.DataMap.setValue(app, "dmRplyParam", "BBSCTT_ESNTAL_NO", rplyNo);
            util.DataMap.setValue(app, "dmRplyParam", "BBSCTT_TYPE_SE_CD", rplyCd);
            
            doDtlList();
            doRplyList();
            
        });
    }
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    
    // 컨테이너에 스크롤이 포함된경우 최상단으로 변경
    app.getContainer().scrollTo(0, 0);
    
    /*
     * 1. 솔로봇 : 솔로봇 상담 종류?(필요없을거 같아) / 솔로봇 상담 주제 / 청소년 상태?(잘모르겠네) / 청소년 연령?(잘모르겠네) / 솔로봇 채팅상담 내용
     * 2. 이음-e : 이메일 / 안내문 발송주기?(있으면 좋을거 같아) / 이음-e 종류 / 이음-e 회기 / 이음-e 진행 내용
     * 3. 웹심리 : 검사결과 / 댓글내용
     * 4. 고민해결백과 : 고민해결백과명 / 댓글내용
     * 5. 자녀맘터치법 : 부모성명?(필요없을거 같아) / 제목 / 내용 / 공개여부?(잘모르겠네)
     */
    var dsBoardList = app.lookup("dsBoardList");
    var dmDtlParam = app.lookup("dmDtlParam");
    
    var vcGrpBoardLayout = app.lookup("grpBoardDtl").getLayout();
    var vcBoardTitle = app.lookup("comFormTitle");
    
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
    var bbscttTypeSeCd = dmDtlParam.getValue("BBSCTT_TYPE_SE_CD");
    
    if(bbscttTypeSeCd == "02") { // 01:솔로봇
        
        vcBoardTitle.title = "솔로봇채팅(댓글)";
                
        vcGrpBoardLayout.setRowVisible(3, true);        // 솔로봇상담주제
        vcGrpBoardLayout.setRowVisible(4, true);        // 솔로봇 채팅 답변내용
        vcGrpBoardLayout.setRowVisible(5, false);       // 이음 종류
        vcGrpBoardLayout.setRowVisible(6, false);       // 이음-e 답변내용
        vcGrpBoardLayout.setRowVisible(7, false);       // 웹심리 검사주제
        vcGrpBoardLayout.setRowVisible(8, false);       // 웹심리 검사결과
        vcGrpBoardLayout.setRowVisible(9, false);       // 고민해결백과 명
        vcGrpBoardLayout.setRowVisible(10, false);      // 게시글 내용
        
        util.Control.setVisible(app, true, "cominfomsg1");
                    
    } else if(bbscttTypeSeCd == "03") {  //03:이음-e
        
        vcBoardTitle.title = "이음-e(댓글)";
        
        vcGrpBoardLayout.setRowVisible(3, false);
        vcGrpBoardLayout.setRowVisible(4, false);
        vcGrpBoardLayout.setRowVisible(5, true);
        vcGrpBoardLayout.setRowVisible(6, true);
        vcGrpBoardLayout.setRowVisible(7, false);
        vcGrpBoardLayout.setRowVisible(8, false);
        vcGrpBoardLayout.setRowVisible(9, false);
        vcGrpBoardLayout.setRowVisible(10, false);
        
        util.Control.setVisible(app, false, "cominfomsg1");
        
    } else if(bbscttTypeSeCd == "04") { // 04:웹심리
    
        vcBoardTitle.title = "웹심리(댓글)";
        
        vcGrpBoardLayout.setRowMinHeight(8, 200);
        
        vcGrpBoardLayout.setRowVisible(3, false);
        vcGrpBoardLayout.setRowVisible(4, false);
        vcGrpBoardLayout.setRowVisible(5, false);
        vcGrpBoardLayout.setRowVisible(6, false);
        vcGrpBoardLayout.setRowVisible(7, true);
        vcGrpBoardLayout.setRowVisible(8, true);
        vcGrpBoardLayout.setRowVisible(9, false);
        vcGrpBoardLayout.setRowVisible(10, true);
        
        util.Control.setVisible(app, true, "cominfomsg1");
        
    } else if(bbscttTypeSeCd == "14") { // 14:고민해결백과
        
        vcBoardTitle.title = "고민해결백과(댓글)";
        
        vcGrpBoardLayout.setRowMinHeight(8, 400);
        
        vcGrpBoardLayout.setRowVisible(3, false);
        vcGrpBoardLayout.setRowVisible(4, false);
        vcGrpBoardLayout.setRowVisible(5, false);
        vcGrpBoardLayout.setRowVisible(6, false);
        vcGrpBoardLayout.setRowVisible(7, false);
        vcGrpBoardLayout.setRowVisible(8, false);
        vcGrpBoardLayout.setRowVisible(9, true);
        vcGrpBoardLayout.setRowVisible(10, true);
        
        util.Control.setVisible(app, true, "cominfomsg1");
        
    } else if(bbscttTypeSeCd == "15") { // 15:자녀맘터치범
        
        vcBoardTitle.title = "자녀맘터치법(댓글)";
        
        vcGrpBoardLayout.setRowMinHeight(8, 400);
             
        vcGrpBoardLayout.setRowVisible(3, false);
        vcGrpBoardLayout.setRowVisible(4, false);
        vcGrpBoardLayout.setRowVisible(5, false);
        vcGrpBoardLayout.setRowVisible(6, false);
        vcGrpBoardLayout.setRowVisible(7, false);
        vcGrpBoardLayout.setRowVisible(8, false);
        vcGrpBoardLayout.setRowVisible(9, false);
        vcGrpBoardLayout.setRowVisible(10, true);
        
        util.Control.setVisible(app, false, "cominfomsg1");
        
    }
    
    // CRUD 권한에 따른 화면 구성
    if (psType == "READ") {
        
        // 원글 Control 통제
        if (userGroupAuthrt != '340') {
            util.Control.setEnable(app, true, "grpCnsltntAsgn");
        } else {
            util.Control.setEnable(app, false, "grpCnsltntAsgn");
        }
        util.Control.setEnable(app, false, "cmnAutoHeightTextarea1");
        
        // 추가입력사항 Control 통제
        util.Control.setEnable(app, false, ["rdbSxdc", "cbgYngbgsStts", "grpLinkPrcs"]);                                          // 내담자 성별, 상담대상구분, 연계처리내역 
        util.Control.setEnable(app, false, ["cmbAcbg", "cmbGrade", "cmbGrdtn"]);                                                  // 내담자 학력
        util.Control.setEnable(app, false, ["cmbPetbc", "ipbPetbcCn"]);                                                           // 피상담자구분
        util.Control.setEnable(app, false, ["cmbProbmSttsMlsfc", "cmbProbmSttsSclas", "cmbProbmCasLclas", "cmbProbmCasSclas"]);   // 문제상태 ComboBox
        util.Control.setReadOnly(app, true, ["grpProbmStts"]);                                                                    // 문제상태 Group
        
        // 댓글 작성 통제
        util.Control.setVisible(app, true, "grpInsertCmnt");
        
        // Floating Button
        // 좌측 하단 Button 통제
        util.Control.setVisible(app, true, ["btnAdd4", "btnAdd2"]);
        
        if (bbscttTypeSeCd == "03") {
            util.Control.setVisible(app, true, ["btn18", "btnAdd5"]);
        } else {
            util.Control.setVisible(app, false, ["btn18", "btnAdd5"]);
        }
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : true / 저장,취소 : false
        util.Control.setVisible(app, true, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
        app.lookup("txa1").value = "";
        
    } else if (psType == 'UPDATE') {
        
        // 내담자 학력 Enabled 처리
        if (dsBoardList.getValue(0, "ACBG_SE_CD") != "") {
            cmbAcbgSelectionChange("UPDATE");
            cmbGradeSelectionChange("UPDATE");
        }
        
        // 피상담자구분 Enabled 처리
        if (dsBoardList.getValue(0, "REAL_CONSTT_SE_CD") != "") {
            cmbPetbcSelectionChange("UPDATE");
        }
        
        // 문제상태 Enabled 처리
        if (dsBoardList.getValue(0, "PROBM_STTS_LCLAS_SE_CD") != "") {
            cmbProbmSttsLclasSelectionChange("UPDATE");
            cmbProbmSttsMlsfcSelectionChange("UPDATE");
            cmbProbmSttsSclasSelectionChange("UPDATE");
            cmbProbmCasLclasSelectionChange("UPDATE");
            cmbProbmCasSclasSelectionChange("UPDATE");
        }
        
        // 원글 Control 통제
        util.Control.setEnable(app, false, "grpCnsltntAsgn");
        util.Control.setEnable(app, true, "cmnAutoHeightTextarea1");
        
        // 추가입력사항 Control 통제
        util.Control.setEnable(app, true, ["rdbSxdc", "cmbAcbg", "cmbPetbc", "cbgYngbgsStts", "grpLinkPrcs"]);      // 내담자 성별, 학력, 피상담자구분, 상담대상구분, 연계처리내역
        util.Control.setReadOnly(app, false, ["grpProbmStts"]);                                                     // 문제상태 Group
        
        // 댓글 작성 통제
        util.Control.setVisible(app, false, "grpInsertCmnt");
        
        // Floating Button
        // 좌측 하단 Button 통제
        util.Control.setVisible(app, false, ["btnAdd4", "btnAdd2"]);
        
        if (bbscttTypeSeCd == "03") {
            util.Control.setVisible(app, false, ["btn18", "btnAdd5"]);
        }
        
        // 우측 하단(CRUD 버튼) Button 통제 - 수정,삭제 : false / 저장,취소 : true
        util.Control.setVisible(app, false, ["btnRevise", "btnDelete"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    }
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
//    app.lookup("dsBoardListEum").clearData();
    util.DataSet.clear(app, "dsBoardListEum");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        
        if (pbSuccess) {
            
            // TODO 권한 처리 필요            
            app.lookup("grpBoardDtl").redraw();
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            var dsBoardList = app.lookup("dsBoardList");
            var dsCouns = app.lookup("dsCouns");
            var dmCouns = app.lookup("dmCouns");
            
            var asgnWorkDay = dsBoardList.getValue(0, "REG_DT");
            
            // 상담자할당 근무일자 ▷ 할당된 근무일자가 존재하면 setValue 후 서브미션(subInsertCounselor) 호출
            if (asgnWorkDay != null && asgnWorkDay != "") {
                dmCouns.setValue("WORK_YMD", asgnWorkDay);
                counselorlist();
                
            /*
             * 2023.06.02 추가 - Jeong.Won.Je
             * 상담원이 할당된 게시글을 상세페이지를 조회하고 상담원이 할당되지 않은 게시글의 상세페이지 조회시 상담원 할당 ComboBox의 데이터셋이 그대로 존재
             * → 상담원 할당 ComboBox의 데이터셋(dsCouns) 데이터 Clear 추가
             */
            } else {
                dsCouns.clearData();
            }
            
            util.Control.redraw(app, "grpDetail");
        }
    });
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doRplyList(psStatus) {
    
    var vcGrpCmtList = app.lookup("grpCmntList");
    // 타이틀을 제외한 댓글항목 초기화
    vcGrpCmtList.getChildren().forEach(function(ctrl) {
        if (ctrl.type != "udc.com.comFormTitle") {
            vcGrpCmtList.removeChild(ctrl, true);
        }
    });
    console.log("doRplyList");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subReplyList", function(pbSuccess) {
        if(pbSuccess){
            var dsRplyList = app.lookup("dsReply");         
            var count = dsRplyList.getRowDataRanged().length;
            var container = app.lookup("grpCmntList");
            
            if(count == 0){
                var vcOptNonCmt = new cpr.controls.Output("optNonCmt");
                vcOptNonCmt.value = "작성된 댓글이 없습니다.";
                vcOptNonCmt.style.css({
                    "text-align": "center"
                });
                container.addChild(vcOptNonCmt, {
                    "width": "100px",
                    "height": "25px"
                });
            } else {
                for(var i=0; i<count; i++){
                    var group_12 = new cpr.controls.Container("grp4"+i);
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
                    formLayout_8.setColumns(["120px", "1fr", "80px"]);
                    formLayout_8.setColumnAutoSizing(0, true);
                    formLayout_8.setUseColumnShade(0, true);
                    formLayout_8.setRows(["100px"]);
                    formLayout_8.setRowAutoSizing(0, true);
                    group_12.setLayout(formLayout_8);
                    container.addChild(group_12, {
                    "autoSize": "none",
                    "width": "1260px",
                    "height": "1fr"
                    });
                    
                    // 댓글 템플릿 작성자 출력항목 설정
                    var vsCmntWriterInfo = "";
                    
                    var vsWriterNm = dsRplyList.getValue(i, "WRTR_NM_ENCPT");
                    var vsDay = dsRplyList.getValue(i, "FRST_REG_YMD");
                    var vsTime = dsRplyList.getValue(i, "FRST_REG_TIME");
                    var WrtId = dsRplyList.getValue(i, "FRST_RGTR_ID");
                    
                    var output_15 = new cpr.controls.Output("opt3"+i);
                    output_15.value = vsWriterNm + "\r\n" + vsDay + "\r\n" + vsTime;
                    output_15.style.setClasses(["label"]);
                    output_15.style.css({
                        "text-align" : "center",
                        "padding" : "0px"
                    })
                    group_12.addChild(output_15, {
                        "colIndex": 0,
                        "rowIndex": 0                        
                    });
                    
                    var textArea_2 = new udc.cmn.cmnAutoHeightTextArea("txa2"+i);
                    textArea_2.readOnly = true;
                    textArea_2.maxLength = 13300;
                    textArea_2.style.css({
                        "border-right-style" : "none",
                        "border-left-style" : "none",
                        "border-bottom-style" : "none",
                        "border-top-style" : "none"
                    });
//                    textArea_2.bind("value").toDataSet(app.lookup("dsReply"), "CMNT_CN", i);
                    textArea_2.value = app.lookup("dsReply").getValue(i, "CMNT_CN");
                    group_12.addChild(textArea_2, {
                        "colIndex": 1,
                        "rowIndex": 0
                    });
                    
                    var group_13 = new cpr.controls.Container("grp5"+i);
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
                    
                    var button_7 = new cpr.controls.Button("btnDelete2"+i);
                    button_7.value = "삭제";
                    button_7.userData("idx", i);
                    button_7.userData("tx", textArea_2.id);
                    button_7.userData("btnDeleteId", button_7.id);
                    button_7.userData("rplySeq", app.lookup("dsReply").getValue(i, "CMNT_ESNTAL_NO"));
                    button_7.userData("boardSeq", app.lookup("dsReply").getValue(i, "BBSCTT_ESNTAL_NO"));
                    button_7.userData("oBbscttTypeSeCd", app.lookup("dsReply").getValue(i, "BBSCTT_TYPE_SE_CD"));
                    button_7.userData("rgtrid", app.lookup("dsReply").getValue(i, "FRST_RGTR_ID"));
                    button_7.iconAlign = "left";
                    button_7.style.setClasses(["btn-gray"]);
                    if(typeof onBtnCmntDelClick == "function") {
                        button_7.addEventListener("click", onBtnCmntDelClick);
                    }
                    group_13.addChild(button_7, {
                        "colIndex": 0,
                        "rowIndex": 2,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height" : 25
                    });
                    
                    var button_6 = new cpr.controls.Button("btnRevise2"+i);
                    button_6.value = "수정";
                    button_6.userData("idx", i);
                    button_6.userData("tx", textArea_2.id);
                    button_6.userData("revise2", button_6.id);
                    button_6.userData("rplySeq", app.lookup("dsReply").getValue(i, "CMNT_ESNTAL_NO"));
                    button_6.userData("boardSeq", app.lookup("dsReply").getValue(i, "BBSCTT_ESNTAL_NO"));
                    button_6.userData("oBbscttTypeSeCd", app.lookup("dsReply").getValue(i, "BBSCTT_TYPE_SE_CD"));
                    button_6.userData("rgtrid", app.lookup("dsReply").getValue(i, "FRST_RGTR_ID"));
                    button_6.style.setClasses(["btn-primary"]);
                    if(typeof onBtnCmntRevClick == "function") {
                        button_6.addEventListener("click", onBtnCmntRevClick);
                    }
                    group_13.addChild(button_6, {
                        "colIndex": 0,
                        "rowIndex": 1,
                        "horizontalAlign": "center",
                        "width": 60,
                        "height" : 25
                    });
                    
                    var rgtrId = button_7.userData("rgtrid");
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
                     
                }
            }
                                     
        }
    });
}


/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doReplySave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subReplySave", function(pbSuccess) {
        if (pbSuccess) {
            // 저장여부
            mbIsSave = true;
              
            // 저장시 재조회를 위한 게시글 시퀀스값 저장            
            var vnBbsENo = app.lookup("subReplySave").getMetadata("CMNT_ESNTAL_NO");
            util.DataMap.setValue(app, "dmRplyParam", "CMNT_ESNTAL_NO", vnBbsENo);
            app.lookup("txa1").value = "";
            doRplyList("save");
        }
    });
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

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    
}

/*
 * "답변 저장" 버튼(btnComtSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnComtSaveClick(e){
    var btnComtSave = e.control;
    
    var vcRplyTxa = app.lookup("txa1");
    var rplyContent = vcRplyTxa.value;
    
    var voRplyParam = app.lookup("dmRplyParam");
    
    if(rplyContent.length == 0 || rplyContent.trim() == ""){
        
        util.Msg.alert(app, "내용을 입력해주세요", function(){
            vcRplyTxa.focus();
        }, "내용입력");
        
    } else {
        var voDsRplyList = app.lookup("dsReply");
        var dmDtlParam = app.lookup("dmDtlParam");
        
        var rplyData = {
            "BBSCTT_ESNTAL_NO" : dmDtlParam.getValue("BBSCTT_ESNTAL_NO"),
            "BBSCTT_TYPE_SE_CD" : dmDtlParam.getValue("BBSCTT_TYPE_SE_CD"),
            "CMNT_CN" : rplyContent,
            "WRTR_NM_ENCPT" : user["USER_NM"]
        }
        
        voDsRplyList.insertRowData(0, false, rplyData);
        
        doReplySave("CREATE");
        
        /*
         * var voUserNm = util.Auth.getUserInfo(app, "USER_NM");
         * var bbsNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
         * voRplyParam.setValue("WRTR_NM_ENCPT", voUserNm);
         * voRplyParam.setValue("BBSCTT_ESNTAL_NO", bbsNo);
         * voRplyParam.setValue("BBSCTT_TYPE_SE_CD", oBbscttTypeSeCd);
         * 
         * voDsReply.clear();
         * voDsReply.insertRowData(0, true, voRplyParam.getDatas());
         * 
         * util.DataSet.setValue(app, "dsReply", 0, "CMNT_CN", rplyContent);
         */
    }
}

/*
 * "저장" / "수정" 버튼(btnCmntRev)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCmntRevClick(e){
    var btnCmntRev = e.control;
    
    var idx = btnCmntRev.userData("idx");
    var txaId = btnCmntRev.userData("tx");
    
    var vcRplyTxa = app.lookup(txaId);
    
    var revise_BtnId = btnCmntRev.userData("revise2");
    var delete_BtnId = app.lookup("btnDelete2"+idx).id;
    
    if(btnCmntRev.value =="저장"){
        var rplyCn = vcRplyTxa.value;
        
        if (rplyCn.length == 0 || rplyCn.trim() == "") {
        
            util.Msg.alert(app, "내용을 입력해주세요.", null, function() {
                vcRplyTxa.focus();
            });
            
        } else {
            
            util.DataSet.setValue(app, "dsReply", idx, "CMNT_CN", rplyCn);
            
            // 저장 서브미션 호출
            util.Submit.send(app, "subReplySave", function(pbSuccess) {
                if (pbSuccess) {
                    
                    util.Control.setReadOnly(app, true, txaId);
                    
                    util.Control.setValue(app, revise_BtnId, "수정");
                    util.Control.setValue(app, delete_BtnId, "삭제");
                    
                    doRplyList();
                }
            });
        }
    } else if (btnCmntRev.value == "수정") {
        
        util.Control.setReadOnly(app, false, txaId);
        
        util.Control.setValue(app, revise_BtnId, "저장");
        util.Control.setValue(app, delete_BtnId, "취소");
        
        util.Control.setFocus(app, txaId);
    }
}

/*
 * "삭제" / "취소" 버튼(btnCmntDel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCmntDelClick(e){
    var btnCmntDel = e.control;
    
    var idx = btnCmntDel.userData("idx");
    var txaId = btnCmntDel.userData("tx");
    
    var dsRplyList = app.lookup("dsReply");
    var vcRplyTxa = app.lookup(txaId);
    
    var revise_BtnId = app.lookup("btnRevise2"+idx).id;
    var delete_BtnId = btnCmntDel.userData("btnDeleteId");
    
    if(btnCmntDel.value == "삭제"){
        
        util.Msg.confirm(app, "CRM-M002", null, function() {
            
            util.DataSet.deleteRow(app, "dsReply", idx);
            
            util.Submit.send(app, "subReplySave", function(pbSuccess) {
                if(pbSuccess){
                    doRplyList();             
                }
            });
        });
    } else if (btnCmntDel.value == "취소") {
        
        dsRplyList.revertRow(idx);
        
        vcRplyTxa.value = dsRplyList.getValue(idx, "CMNT_CN");
        
        util.Control.setReadOnly(app, true, txaId);
        
        util.Control.setValue(app, revise_BtnId, "수정");
        util.Control.setValue(app, delete_BtnId, "삭제");
    }
    
    app.lookup("grpCmntList").redraw();
}

/*
 * "메모 및 문제상태 저장" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    var brdNo = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
//    var crisis = util.Control.getValue(app, "cmb5");
//    util.DataSet.setValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO", brdNo);
//    util.DataSet.setValue(app, "dsBoardList", 0, "CRISIS_TYPE_SE_CD", crisis);
    
    var txt = app.lookup("cmnAutoHeightTextarea1").value;

    // 문제상태, 메모저장
    var no = util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO");            
    util.DataMap.setValue(app, "dmMemo", "CONSTT_ID", app.lookup("cmb2").value);
    util.DataMap.setValue(app, "dmMemo", "MEMO_NM", app.lookup("cmnAutoHeightTextarea1").value);
    util.DataMap.setValue(app, "dmMemo", "BBSCTT_ESNTAL_NO", no);
    
    console.log(" cmb1 :::::::::::::::::::::::::::::: " + app.lookup("cmb1").value);
    
    util.DataMap.setValue(app, "dmMemo", "PROBM_STTS_LCLAS_SE_CD", app.lookup("cmb1").value); // 문제상태 대분류
    util.DataMap.setValue(app, "dmMemo", "PROBM_STTS_MLSFC_SE_CD", app.lookup("cmb3").value); // 문제상태 중분류
    util.DataMap.setValue(app, "dmMemo", "PROBM_STTS_SCLAS_SE_CD", app.lookup("cmb4").value); // 문제상태 소분류
    util.DataMap.setValue(app, "dmMemo", "PROBM_CAS_LCLAS_SE_CD", app.lookup("cmb6").value); // 문제원인 대분류
    util.DataMap.setValue(app, "dmMemo", "PROBM_CAS_SCLAS_SE_CD", app.lookup("cmb7").value); // 문제원인 소분류
    util.DataMap.setValue(app, "dmMemo", "ETC_CN", app.lookup("ipb1").value); // 문제상세
    
    util.DataMap.setValue(app, "dmMemo", "BBSCTT_TYPE_SE_CD", oBbscttTypeSeCd ); // 게시글유형구분코드
    
    console.log(" oBbscttTypeSeCd :::::::::::::::::::::::::::::: " + oBbscttTypeSeCd);
    console.log(" 상담자할당 :::::::::::::::::::::::::::::: " + app.lookup("cmb2").value);
    
    if(app.lookup("cmb2").value == null || app.lookup("cmb2").value == "null" || app.lookup("cmb2").value == ""){
        util.Msg.alert(app, "상담자 할당을 먼저해주세요.");
            return false;
    }
    
    util.Submit.send(app, "subInsertMemo", function(){
        doDtlList("save");
    });
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 상담원할당 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
    var dti2 = e.control;
    
    var selectedDay = dti2.value;
    
    var dmCouns = app.lookup("dmCouns");
    var vcCounselorCmb = app.lookup("cmb2");
    
    dmCouns.setValue("WORK_YMD", selectedDay);
    vcCounselorCmb.selectItem(0);

    counselorlist();
}

function counselorlist(){
    
    // 선택한 근무일자에 해당하는 근무자 List 조회
    util.Submit.send(app, "subInsertCounselor", function(pbSuccess) {
        if (pbSuccess) {
            app.lookup("grpCnsltntAsgn").redraw();
        }
    });
}

/*
 * 상담사할당 "저장" 버튼(grp5Btn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onGrp5BtnClick(e){
    var grp5Btn = e.control;
    
    var consttId = app.lookup("cmb2").value.length;
    
    // 그룹 권한 구분 체크
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
    
    if (userGroupAuthrt != 340) {
        
        var dmSaveCounselor = app.lookup("dmSaveCounselor");
        var dsBoardList = app.lookup("dsBoardList");
        var selectedDay = app.lookup("dti2").value;
        var selectedConsttId = app.lookup("cmb2").value;
        
        if (selectedConsttId.length > 0) {
            dmSaveCounselor.setValue("BBSCTT_ESNTAL_NO", dsBoardList.getValue(0, "BBSCTT_ESNTAL_NO"));
            dmSaveCounselor.setValue("BBSCTT_TYPE_SE_CD", dsBoardList.getValue(0, "BBSCTT_TYPE_SE_CD"));
            dmSaveCounselor.setValue("CONSTT_ID", selectedConsttId);
            dmSaveCounselor.setValue("REG_DT", selectedDay);
            
            // 상담원 할당 저장
            util.Msg.confirm(app, "CRM-M001", null, function() {
                util.Submit.send(app, "subSaveCounselor", function(pbSuccess) {
                    if (pbSuccess) {
                        
                        doDtlList("save");
                    }
                });
            });
        } else {
            util.Msg.alert(app, "상담원을 선택해주세요.", null, null, "안내");
        }
        
    } else {
        util.Msg.alert(app, "상담자할당은 관리자 권한입니다.");
    }
}

/*
 * "취소" 버튼(btnCnsltntAsgnRtrcn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCnsltntAsgnRtrcnClick(e){
    var btnCnsltntAsgnRtrcn = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    var vaAsgnWorkDay = dsBoardList.getValue(0, "REG_DT");
    var vaAsgnCnsltntId = dsBoardList.getValue(0, "CONSTT_ID");
    
    if (vaAsgnWorkDay != "" && vaAsgnCnsltntId != "") {
        util.Msg.confirm(app, "CRM-M016", "등록된 할당내역", function() {
            
            // 서브미션 호출
            util.Submit.send(app, "subDeleteCnsltntAsgn", function(pbSuccess) {
                if (pbSuccess) {
                    doDtlList("save");
                }
            });
        });
    } else {
        util.Msg.alert(app, "등록된 할당내역이 없으므로 취소가 불가능합니다.\n상담원 할당을 진행해주세요.");
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 상담원할당 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 내담자 학력 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
function cmbAcbgSelectionChange(psState){
    
    var vcAcbgCombo = app.lookup("cmbAcbg");        // 학력구분
    var vcGradeCombo = app.lookup("cmbGrade");      // 학년구분
    var vcGrdtnCombo = app.lookup("cmbGrdtn");      // 졸업상태구분
    
    console.log("psState ::: " + psState);
    if (psState != "UPDATE") {
        vcGradeCombo.value = "";     // 학년구분 초기화
        vcGrdtnCombo.value = "";    // 졸업상태구분 초기화
    }
    
    var vcAcbgComboVal = vcAcbgCombo.value;
    console.log("vcAcbgComboValue ::: " + vcAcbgComboVal);
    
    if (vcAcbgComboVal == '0' || vcAcbgComboVal == '01' || vcAcbgComboVal == '91' || vcAcbgComboVal == '92' || vcAcbgComboVal == '') {
        vcGradeCombo.enabled = false;
    } else {
        vcGradeCombo.enabled = true;
    }
    
    vcGrdtnCombo.enabled = false;
    
    switch (vcAcbgComboVal) {
        case "01": // 미취학
        case "91": // 무학
        case "92": // 무응답
            vcGradeCombo.value = ""; // 학년구분
            break;
        case "02": // 초등학교
            vcGradeCombo.filterExp = "value == '' || value < 7";
            break;
        case "03": // 중학교
        case "04": // 고등학교
            vcGradeCombo.filterExp = "value == '' || value < 4";
            break;
        case "05": // 대학
            vcGradeCombo.filterExp = "value == '' || value < 5";
            break;
        case "06": // 대학원            
        case "07": // 전문대
            vcGradeCombo.filterExp = "value == '' || value < 3";
            break;
    }
}

function cmbGradeSelectionChange(psState) {
    
    var vcAcbgCombo = app.lookup("cmbAcbg");        // 학력구분
    var vcGradeCombo = app.lookup("cmbGrade");      // 학년구분
    var vcGrdtnCombo = app.lookup("cmbGrdtn");      // 졸업상태구분
    
    if (psState != "UPDATE") {
        vcGrdtnCombo.value = "";            // 졸업상태구분 초기화
    }
    
    var vcGradeComboVal = vcGradeCombo.value;
    console.log("vcGradeComboVal ::: " + vcGradeComboVal);
    
    if (vcGradeComboVal == '0' || vcGradeComboVal == null || vcGradeComboVal == '') {
        vcGrdtnCombo.enabled = false;
    } else {
        vcGrdtnCombo.enabled = true;
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 내담자 학력 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 피상담자구분 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
function cmbPetbcSelectionChange(psState) {
    
    var vcPetbcCombo = app.lookup("cmbPetbc");
    var vcPetbcEtcIpb = app.lookup("ipbPetbcCn");
    
    var vcPetbcComboVal = vcPetbcCombo.value;
    
    if (psState != "UPDATE") {
        vcPetbcEtcIpb.value = "";
    }
    
    if (vcPetbcComboVal == "99") {
        vcPetbcEtcIpb.enabled = true;
    } else {
        vcPetbcEtcIpb.enabled = false;
    }
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 피상담자구분 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 문제상태 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
function cmbProbmSttsLclasSelectionChange(psState) {
    
    var vcSttsLclasCombo = app.lookup("cmbProbmSttsLclas");
    var vaNewSelt = vcSttsLclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsLclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD", psState);
}

function cmbProbmSttsMlsfcSelectionChange(psState) {
    
    var vcSttsMlsfcCombo = app.lookup("cmbProbmSttsMlsfc");
    var vaNewSelt = vcSttsMlsfcCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsMlsfcCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD", psState);
}

function cmbProbmSttsSclasSelectionChange(psState) {
    
    var vcSttsSclasCombo = app.lookup("cmbProbmSttsSclas");
    var vaNewSelt = vcSttsSclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcSttsSclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD", psState);
}

function cmbProbmCasLclasSelectionChange(psState) {
    
    var vcCasLclasCombo = app.lookup("cmbProbmCasLclas");
    var vaNewSelt = vcCasLclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcCasLclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD", psState);
}

function cmbProbmCasSclasSelectionChange(psState) {
    
    var vcCasSclasCombo = app.lookup("cmbProbmCasSclas");
    var vaNewSelt = vcCasSclasCombo.getSelection();
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vcCasSclasCombo.value;
    console.log("vsNewVal : " + vsNewVal);
    
    selectProbmSection(vsNewVal, "PROBM_CAS_SCLAS_SE_CD", psState);
}

/**
 * 문제상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 문제상태대분류
    PROBM_STTS_MLSFC_SE_CD 문제상태중분류
    PROBM_STTS_SCLAS_SE_CD 문제상태소분류
    PROBM_CAS_LCLAS_SE_CD  문제원인대분류
    PROBM_CAS_SCLAS_SE_CD  문제원인소분류
 */
function selectProbmSection(vsNewVal, CodeId, psState) {
    
    // param Null 일경우 return false
    //    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId)) return false;
    
    // 상위코드 선택여부 체크
    //comboSelectUpCmmnsCheck(CodeId);
    
    // 문제상태대분류, 문제원인대/소분류 기타(입력 선택시)
    //    comboEtcValueCheck(CodeId);
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmbProbmSttsMlsfc");
    var vcCmbProbmLv3 = app.lookup("cmbProbmSttsSclas");
    var vcCmbProbmLv4 = app.lookup("cmbProbmCasLclas");
    var vcCmbProbmLv5 = app.lookup("cmbProbmCasSclas");
    
    // 문제상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv3.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv4.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 대분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv2.putValue("");
            vcCmbProbmLv3.putValue("");
            vcCmbProbmLv4.putValue("");
            vcCmbProbmLv5.putValue("");
        }
        
        // 문제상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
//        vcCmbProbmLv4.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
//        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 중분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv3.putValue("");
            vcCmbProbmLv4.putValue("");
            vcCmbProbmLv5.putValue("");
        }
        
        // 문제상태소분류
    } else if (CodeId == "PROBM_STTS_SCLAS_SE_CD") {
        // 소분류 선택에 따른 하위 콤보 값 필터링
//        vcCmbProbmLv4.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
//        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 소분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv4.putValue("");
            vcCmbProbmLv5.putValue("");
        }
        
        // 문제원인대분류
    } else if (CodeId == "PROBM_CAS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv5.setFilter("value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "'");
        // 대분류 변경시 하위 콤보 초기화
        if (psState != "UPDATE") {
            vcCmbProbmLv5.putValue("");
        }
    }
    
    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount(), vcCmbProbmLv4.getItemCount(), vcCmbProbmLv5.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
        //console.log("rowCnt=[" + idx + "] = " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt == 1) {
            /* 하위분류 없음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmbProbmSttsMlsfc");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmbProbmSttsSclas");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmbProbmCasLclas");
                    
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmbProbmCasSclas");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmbProbmSttsMlsfc");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmbProbmSttsSclas");
                    break;
                case 2:
                    util.Control.setEnable(app, true, "cmbProbmCasLclas");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmbProbmCasSclas");
                    break;
            }
        }
    });
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 문제상태 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 연계처리내역 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    var checkedList = rdb1.value;
    var linkInstIpb = app.lookup("ipbLinkPrcsCn");
    
    console.log(checkedList);
    
    /*
    if (checkedList != null && checkedList != "") {
        
        if (checkedList.match("02")) {
            
            linkInstIpb.enabled = true;
            
        } else {
            
            linkInstIpb.value = null;
            linkInstIpb.enabled = false;
            
        }
        
    } else {
        
        linkInstIpb.value = "";
        linkInstIpb.enabled = false;
            
    }
    */
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로 조회";
    
    var voInitValue = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsBoardList = app.lookup("dsBoardList");
            
            if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
            } else {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
            }
        }
        app.lookup("grpData").redraw();
        
    }, voInitValue);
    
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputRqstCoursSearch(e){
    var comSearchInputRqstCours = e.control;
    
    var detailUrl = "app/itgcm/bizcmmns/popup/rqstCoursPop";
    var detailTitle = "의뢰경로 조회";
    
    var voInitValue = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 1400, 760, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsBoardList = app.lookup("dsBoardList");
            
            if ("99" == voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]) {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_LCLAS_SE_NM"]); // 접수의뢰경로구분명
            } else {
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_CD", voReturnVal["RCPT_RQST_COURS_SE_CD"]); // 접수의뢰경로구분코드
                dsBoardList.setValue(0, "RCPT_RQST_COURS_SE_NM", voReturnVal["RCPT_RQST_COURS_SE_NM"]); // 접수의뢰경로구분명
            }
        }
        app.lookup("grpData").redraw();
        
    }, voInitValue);
    
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 연계처리내역 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// 좌측 하단 Button 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "설문결과" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e){
    var btn12 = e.control;
//    var initValue = util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO");
//    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttPopup", "설문결과" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//        
//    }, initValue);   

    var initValue = {
        BBSCTT_ESNTAL_NO    : util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO"),
        BBSCTT_TYPE_SE_CD   : util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_TYPE_SE_CD")
    }
    util.Dialog.open(app, "app/couns/constt/medscsnntabrd/counsScD2511", "설문결과" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    }, initValue);
}

/*
 * "메일발송" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e){
    var btn18 = e.control;
    
    var data = {};
    var dsBoardList = app.lookup("dsBoardList");
    var dsBoardData = app.lookup("dsBoardList").getRowData(0);
    var vaEmlAddr = dsBoardData.EML_ADDR_ENCPT;
    var vaEmailSndngYN = dsBoardData.EML_SNDNG_YN;
    
    if (oBbscttTypeSeCd == "03") {
        
            data = openLinkEumMail();
            
    } else {
        if (vaEmlAddr != null && vaEmlAddr != "") {
            data = {
                RECEIVER_EMAIL: dsBoardData.EML_ADDR_ENCPT,
                RECEIVER_FLNM: dsBoardData.WRTR_NM_ENCPT
            }
        }
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송", 1050, 820, function(e) {
        
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        if (returnValue != null && returnValue == "success") {
            
            if (vaEmailSndngYN == "N") {
                dsBoardList.setValue(0, "EML_SNDNG_YN", "Y");
            } else {
                dsBoardList.setRowState(0, cpr.data.tabledata.RowState.UPDATED);
            }
            
            util.Submit.send(app, "subMailProcess", function(pbSuccess) {
                if (pbSuccess) {
//                    util.Msg.alert(app, "메일이 발송되었습니다.");
                }
            });
        }
        
    }, data);
}

/*
 * 게시글유형구분코드 = '03' 즉, 이음-e인 경우 호출되는 메일발송 함수
 */
function openLinkEumMail() {
    
    var dmEumMailDtl = app.lookup("dmEumMailDtl").getDatas();
    
    var categoryVal = dmEumMailDtl.CNCT_NTABRD_CTGRYB_SE_CD;        // 카테고리구분코드
    var sessionVal = dmEumMailDtl.SESN_MNG_NO;                      // 회기관리번호
    var categoryTitle = dmEumMailDtl.CNCT_NTABRD_CTGRYB_NM;         // 카테고리구분명
    var currentSesnTitle = dmEumMailDtl.CURR_SESN_NM;               // 현재회기번호
    var nextSesnTitle = dmEumMailDtl.NEXT_SESN_NM;                  // 다음회기번호
    var emailSendTerm = dmEumMailDtl.EML_SNDNG_CYCL_DAYCNT;         // 이메일발송주기일수
    var replyContent = dmEumMailDtl.CMNT_CN;                        // 댓글내용
    
    var sendContent = "";

    if ((categoryVal == "01" && sessionVal == "4") || (categoryVal == "02" && sessionVal == "4") || (categoryVal == "03" && sessionVal == "4") || (categoryVal == "04" && sessionVal == "3")) {
        
        sendContent = '<div style="width:650px; text-align:center; font-size:0.9rem; letter-spacing:-0.05em; line-height:1.5em; color:#414042; font-family:"Nanum Gothic",맑은 고딕,sans-serif;">'
                    + '<h2 class="logo"></h2>' // <img style="width:148.66px;" src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_eum_logo.png" />
                    + '<div style="padding:40px 20px; text-align:left; border:5px solid #428bd8; border-radius:20px; background-size:140px auto;">' //  background:url(http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_bg.png) 96% 26px no-repeat;
                    + '<h4 style="margin-top:0; line-height:3rem; font-weight:normal; font-size:2rem;">온라인부모교육 <strong>이음-e</strong><br>안내메일</h4>'
                    + '<span style="display:block; width:40px; height:3px; margin-bottom:30px; background:#428bd8;"></span>'
                    + '안녕하세요.<br/>'
                    + '청소년사이버상담센터입니다.<br/><br/>'
                    + '전문상담자의 격려의 메시지가 도착했습니다^^<br/><br/>'
                    + '<table cellpadding="10" cellspacing="0" style="width:600px; padding:10px; font-size:0.8rem; border:1px solid #ddd; color:#414042">'
                    + '   <tr>'
                    + '       <td>'
                    + '             <pre>'
                    + ''                 + replyContent
                    + '             </pre>'
                    + '       </td>'
                    + '   </tr>'
                    + '</table><br/><br/>'
                    +  categoryTitle + ' 온라인부모교육을 ' + sessionVal + '회기까지 완료하신 것을 축하드립니다.<br/><br/>'
                    + '온라인부모교육 이음-e는 언제든지 1회기부터 다시 시작할 수 있으므로 언제든지 필요할 때 찾아주세요.<br/><br/>'
                    + '<p style="text-align:center;"><a href="https://www.cyber1388.kr:447/new_/counsel2_/youth/counseldata/e-um/eum_intro.asp" style="box-sizing:border-box; display:inline-block; min-width:200px; height:46px; padding:0 20px; margin:20px auto 30px auto; line-height:40px; text-align:center; font-weight:bold; font-size:1rem;color:#428bd8; border:3px solid #428bd8; border-radius:30px; text-decoration:none;"><strong style="color:#414042"> '+ '이음-e' + ' </strong> 바로가기 링크</a></p>'
                    + '<p style="margin-bottom:0;text-align:center; font-size:0.8rem;">자녀양육에 대한 고민은 사이버상담센터 채팅상담과.<br/>게시판상담을 이용하실 수 있습니다.'
                    + '<a href="http://www.cyber1388.kr" target="_blank" style="text-decoration:none; color:#428bd8">www.cyber1388.kr</a></p><br/>'
                    + '</div>'
                    + '<h6 class="logo"></h6>' // <img src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_kyci_logo.png" />
                    + '</div>';
                    
    } else {
        
        sendContent = '<div style="width:650px; text-align:center; font-size:0.9rem; letter-spacing:-0.05em; line-height:1.5em; color:#414042; font-family:"Nanum Gothic",맑은 고딕,sans-serif;">'
                    + '<h2 class="logo"></h2>' // <img src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_eum_logo.png" style="width:148.66px;" />
                    + '<div style="padding:40px 20px; text-align:left; border:5px solid #428bd8; border-radius:20px; background-size:140px auto;">' //  background:url(http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_bg.png) 96% 26px no-repeat;
                    + '<h4 style="margin-top:0; line-height:3rem; font-weight:normal; font-size:2rem;">온라인부모교육 <strong>이음-e</strong><br />'
                    + '안내메일</h4>'
                    + '안녕하세요.<br />'
                    + '청소년사이버상담센터입니다.<br />'
                    + '전문상담자의 격려의 메시지가 도착했습니다^^<br />'
                    + '&nbsp;'
                    + '<table cellpadding="10" cellspacing="0" style="width:600px; padding:10px; font-size:0.8rem; border:1px solid #ddd; color:#414042">'
                    + '   <tbody>'
                    + '       <tr>'
                    + '         <td>'
                    + '             <pre>'
                    + ''                + replyContent
                    + '             </pre>'
                    + '         </td>'
                    + '       </tr>'
                    + '   </tbody>'
                    + '</table>'
                    + '<br />'
                    + '<br />'
                    + categoryTitle + ' <strong style="font-weight:bold; color:#428bd8;"> ' + currentSesnTitle.substr(4) + '</strong>를 이용하신지 <strong style="font-weight:bold; color:#428bd8;">' + emailSendTerm + '일</strong>이 지났습니다.<br />'
                    + '<b><a href="https://www.cyber1388.kr:447/new_/counsel2_/youth/counseldata/e-um/eum_intro.asp" style="font-weight:bold; color:#428bd8; text-decoration:none;" target="_blank">' + nextSesnTitle + ' 바로가기</a></b> </u>를 클릭하셔서 다음 프로그램을 이용해 주세요.<br />'
                    + '&nbsp;'
                    + '<p style="text-align:center;"><a href="https://www.cyber1388.kr:447/new_/counsel2_/youth/counseldata/e-um/eum_intro.asp" style="box-sizing:border-box; display:inline-block; min-width:200px; height:46px; padding:0 20px; margin:20px auto 30px auto; line-height:40px; text-align:center; font-weight:bold; font-size:1rem;color:#428bd8; border:3px solid #428bd8; border-radius:30px; text-decoration:none;"><strong style="color:#414042">' + nextSesnTitle + '</strong> 바로가기 링크</a></p>'
                    + '<p style="margin-bottom:0;text-align:center; font-size:0.8rem;">자녀양육에 대한 고민은 언제든지 사이버 채팅이나 게시판상담을 이용하실 수 있습니다.<br />'
                    + '<a href="http://www.cyber1388.kr" style="text-decoration:none; color:#428bd8" target="_blank">www.cyber1388.kr</a></p>'
                    + '</div>'
                    + '<h6 class="logo"></h6>' // <img src="http://cyberm.cyber1388.kr/admin/bbs/images/mail/eummail_kyci_logo.png" />
                    + '</div>';
                    
    }
    
    console.log(sendContent);
    
    var data={
         EMAIL_TITLE        :       "(한국청소년상담복지개발원)온라인부모교육 이음-e 안내메일",
         CONTENTS           :       sendContent,                    /* 답글내용 */
         HTML               :       false,
         RECEIVER_FLNM      :       dmEumMailDtl.BOARD_WRTR_NM,
         RECEIVER_EMAIL     :       dmEumMailDtl.WRTR_EMAIL,
    }
    
    console.log("voMailData : ", data);
    
    return data;
//    app.lookup("dmMail").setValue("BBSCTT_ESNTAL_NO"    , util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"));
//    app.lookup("dmMail").setValue("BBSCTT_TYPE_SE_CD"   , "03");
//    app.lookup("dmMail").setValue("RETE_ESNTAL_NO"      , util.DataSet.getValue(app, "dsDtlReply", 0, "RETE_ESNTAL_NO"));

//    util.openMainMenu(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송", function(){
//    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 1050, 820, function(e){
//          var dialog = e.control;
////        var voRtrnVal = e.returnValue;
////        alert(voRtrnVal);
////        alert(dialog.returnValue);
//        
//        if (dialog.returnValue != null && dialog.returnValue == "success") {
//            
////      alert("DDDD : " + dialog.returnValue);
//        util.Submit.send(app, "subMailProcess", function(pbSuccess){
//            if(pbSuccess){
//                util.Msg.alert(app, "메일이 발송되었습니다."); 
//            }
//        });         
//       }
//    }, data);
}

/*
 * "문자발송" 버튼(btnAdd5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd5Click(e){
    var btnAdd5 = e.control;
    
    var data = "";
    var vaSmsContent = "";
    
    var dsBoardList = app.lookup("dsBoardList").getRowData(0);
    var vaBbscttTypeSeCd = dsBoardList.BBSCTT_TYPE_SE_CD;
    var vaMblTelno = dsBoardList.MBL_TELNO_ENCPT;
    
    console.log("vaMblTelno ::: " + vaMblTelno);
    
    if (vaBbscttTypeSeCd == "03") {
        if (vaMblTelno != null && vaMblTelno != "") {
            data = {
                RECEIVER_SMS: dsBoardList.MBL_TELNO_ENCPT,
                RECEIVER_FLNM: dsBoardList.WRTR_NM_ENCPT,
                CONTENTS: '[Web발신]\n' + '<프로그램 안내공지>\n' +
                    '이음-e 부모교육안내를 이메일로 보내드렸습니다.\n' + '-청소년사이버상담센터-'
            }
        }
    } else {
        if (vaMblTelno != null && vaMblTelno != "") {
            // 솔로봇채팅(댓글)
            if (vaBbscttTypeSeCd == "02") {
                vaSmsContent = '[Web발신]\n' + '솔로봇상담 이용에 대한 도담쌤의 응원 메시지가 도착했습니다.\n' +
                    '청소년사이버상담센터 홈페이지의 솔로봇상담 - 도담쌤의 응원 메시지에서 메시지를 확인할 수 있습니다.\n' + '-청소년사이버상담센터-'
                // 웹심리(댓글)
            } else if (vaBbscttTypeSeCd == "04") {
                vaSmsContent = '[Web발신]\n' + '웹심리검사 댓글상담 고민글에 대한 상담자의 답변이 도착하였습니다.\n' +
                    '청소년사이버상담센터 홈페이지의 웹심리검사 상담자답변에서 답변글을 확인할 수 있습니다.\n' + '-청소년사이버상담센터-'
                // 고민해결백과(댓글)
            } else if (vaBbscttTypeSeCd == "14") {
                vaSmsContent = '[Web발신]\n' + '고민해결백과 댓글상담 고민글에 대한 상담자의 답변이 도착하였습니다.\n' +
                    '청소년사이버상담센터 홈페이지에서 고민해결백과 상담자답변에서 답변글을 확인할 수 있습니다.\n' + '-청소년사이버상담센터-'
            }
            
            data = {
                RECEIVER_SMS: dsBoardList.MBL_TELNO_ENCPT,
                RECEIVER_FLNM: dsBoardList.WRTR_NM_ENCPT
//                CONTENTS: vaSmsContent
            }
        }
    }
    
    util.Dialog.open(app, "app/itgcms/syscmmn/sms/SmsSend", "문자 발송" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    }, data);
}

/*
 * "상담이력" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsList", "연계상담 게시판" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });   
}

/*
 * 위기관리구분 "저장" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
//    var crisis = app.lookup("cmb5").value
//    
//    if(crisis != null && crisis != ""){
//        util.Submit.send(app, "subInsertCrisis", function(){
//        
//        });
//        
//    }

    var initValue={
        bbscttNo    :   util.DataSet.getValue(app, "dsBoardList", 0, "BBSCTT_ESNTAL_NO"),
        bbscttCd    :   oBbscttTypeSeCd,
        clienaId    :   util.DataSet.getValue(app, "dsBoardList", 0, "CLIENA_ID"), // 내담자아이디
        clienaNm    :   util.DataSet.getValue(app, "dsBoardList", 0, "WRTR_NM_ENCPT_NM") // 내담자명
//        chroNo      :   util.DataSet.getValue(app, "dsBoardList", 0, "CHRO_NO"),
    };
    console.log(" initValue ===> " + initValue)
    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기", 940, 760, function(){
        doDtlList();
    }, initValue);
    
}
// ------------------------------------------------------------------------------------------------------------------------------------
// 좌측 하단 Button 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------

// ------------------------------------------------------------------------------------------------------------------------------------
// CRUD Button 함수 Start
// ------------------------------------------------------------------------------------------------------------------------------------
/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var userGroupAuthrt = user["GROUP_AUTHRT_SE_CD"];
    
    /*
     * validation Check
     * 1. 내담자 성별 - AYE100 ok    
     */
    
    var dsBoardList = app.lookup("dsBoardList");
    
    var preMemoCn = dsBoardList.getOriginalValue(0, "MEMO_NM");
    var nextMemoCn = app.lookup("cmnAutoHeightTextarea1").value;
    
    if (userGroupAuthrt == 340) {
        if (!util.validate(app, "rdbSxdc")) return false;
    }
    
    if (dsBoardList.isModified()) {
        util.Msg.confirm(app, "CRM-M001", null, function() {
            // 메모 저장
            if (nextMemoCn.trim().length > 0) {
                if (nextMemoCn.trim() != preMemoCn) {
                    console.log("메모 저장한다~~~");
                    util.Submit.send(app, "subInsertMemo", function(pbSuccess) {
                        
                    });
                }
            }
            
            util.Submit.send(app, "subUpdateDetail", function(pbSuccess) {
                if (pbSuccess) {
                    // CRUD에 따른 화면 구성 함수
                    setDtlCrud("READ");
                    
                    // 게시글(원글) 및 답글 재조회
                    doDtlList();
                }
            });
        }, null, "안내");
    } else {
        util.Msg.alert(app, "INF-M006", null, function() {
            
        }, "알림");
    }
}
/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    // CRUD에 따른 화면 구성 함수
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    
    // 데이터 셋 초기값 전환
    dsBoardList.revert();
    
    // CRUD에 따른 화면 구성 함수
    setDtlCrud("READ");
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    // 목록창 전환    
    selectMdiListItem();
}
// ------------------------------------------------------------------------------------------------------------------------------------
// CRUD Button 함수 End
// ------------------------------------------------------------------------------------------------------------------------------------
