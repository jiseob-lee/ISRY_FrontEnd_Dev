/************************************************
 * @파일명 : EduHrChartDtlAllInsert.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 7. 22. 오후 12:46:46
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 7. 25. Lee.Seung.Yeon
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = vdTodayDate.substring(0, 4) + vdTodayDate.substring(5, 7) + vdTodayDate.substring(8, 10); // 오늘일자(YYYYMMDD)
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    var objDsMap = app.lookup("dmSearch");
    
    util.DataSet.clear(app, "dsEduSchdlDtlList");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, "grpData");
            
            //console.log("승인상태구분코드::::::::::::::: " + app.lookup("dsEduSchdlDtlList").getValue(0, "APRV_STTS_SE_CD"));
            if (app.lookup("dsEduSchdlDtlList").getValue(0, "APRV_STTS_SE_CD") == '0' ||
                app.lookup("dsEduSchdlDtlList").getValue(0, "APRV_STTS_SE_CD") == '1') {
                
                app.lookup("btnAllDel").enabled = true;
            } else {
                app.lookup("btnAllDel").enabled = false;
            }
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 그리드 데이터 변경사항 체크
    //    if (util.Grid.isModified(app, "grdList", "CRM")) {
    //        return false;
    //    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
    
    if (app.lookup("grdList").getCheckRowIndices().length == 0) {
        util.Msg.alert(app, "INF-M000", "저장할 데이터를 선택해 주세요.");
        return false;
    }
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdList")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

/**
 * 데이터 전제삭제
 */
function doAllDel() {
    
    util.Msg.confirm(app, "CRM-M016", "상세내역", function() {
        
        // 전체삭제 서브미션 호출
        util.Submit.send(app, "subAllDel", function(pbSuccess) {
            if (pbSuccess) {
                doList("save");
            }
        });
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setReadOnly(app, true, ["grpList"]);
        
        util.Control.setVisible(app, false, ["btnAllDel", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate"]);
        
    } else {
        
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setReadOnly(app, false, ["grpList"]);
        
        util.Control.setVisible(app, true, ["btnAllDel", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnUpdate"]);
    }
    
    util.Control.redraw(app, "grpData");
    util.Control.redraw(app, "grpList");
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var vsGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD").substr(1, 2);
    
    if (vsGroupAuthrtSeCd == 40)
        util.Control.setVisible(app, false, "btnAllDel");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 사업년도
            var objBizDs = app.lookup("dsBizYr");
            //		    if(objBizDs.getRowCount() == 0) {
            //		        // 테스트 데이터
            //		        objBizDs.insertRowData(0, false, { "BIZ_YR" : "2022" });
            //		        objBizDs.insertRowData(0, false, { "BIZ_YR" : "2021" });
            //		    }
            
            //                app.lookup("cmb6").getSelection()
            //월
            //            app.lookup("cmb1").selectItem(0);
            
            //		    // 교육기관
            //		    app.lookup("dsInst").insertRowData(0, false, {
            //                                                           "INST_NM": "여성가족부",
            //                                                           "INST_NO": "5" }); // 테스트 데이터
            //		    app.lookup("dsInst").insertRowData(0, false, {
            //                                                           "INST_NM": "선택",
            //                                                           "INST_NO": '' });
            //            app.lookup("cmb2").selectItem(0);
            
            //            console.log("교육기관 INST_TYPE_SE_CD::::::::::::::: " + app.lookup("dsInst").getValue(0, "INST_TYPE_SE_CD"));
            //            if (app.lookup("dsInst").getValue(0, "INST_TYPE_SE_CD") == "5") {
            //                app.lookup("cmb2").selectItem(1);
            //            } else {
            //            app.lookup("cmb2").selectItem(0);
            //            }
            
            //            // 교육과정
            //            app.lookup("dsResrce").insertRowData(0, false, {
            //                                                             "PVSN_RESRCE_NM": "자원 테스트",
            //                                                             "RESRCE_NO": "RS2022062900002",
            //                                                             "INST_NO": "5" }); // 테스트 데이터
            //            app.lookup("dsResrce").insertRowData(0, false, {
            //                                                             "PVSN_RESRCE_NM": "선택",
            //                                                             "RESRCE_NO": '',
            //                                                             "INST_NO": '' });
            //            app.lookup("cmb3").selectItem(0);
            
            //		    // 교육구분
            //		    app.lookup("dsEduProgrmSeCd").copyToDataSet(app.lookup("dsEduProgrmSeCdGrd"))
            //
            //		    app.lookup("dsEduProgrmSeCd").insertRowData(0, false, {
            //		                                                            "CMMNS_CD_VALUE_NM": "전체",
            //                                                                    "CMMNS_CD_VALUE": '' });
            //            app.lookup("cmb4").selectItem(0);
            
            onComBtnSearchClear(e);
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e) {
    
    var comBtnSearch1 = e.control;
    
    search();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    
    var comBtnSearch1 = e.control;
    
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    
    // 2. 검색조건 컨트롤 갱신
    try {
        
        app.lookup("cmb6").getItems().forEach((each, i) => {
            Number(each.value) === moment().year() ? app.lookup("cmb6").selectItem(i) : '';
        })
        moment().year() == Number(app.lookup("cmb6").getSelection()[0].value) ?
            '' : app.lookup("cmb6").selectItem(app.lookup("cmb6").getItems().length - 1);
    } catch (e) {
        app.lookup("cmb6").selectItem(0);
    }
    app.lookup("cmb1").selectItem(0);
    if (app.lookup("cmb2").getItemCount() == 2)
        app.lookup("cmb2").selectItem(1);
    if (app.lookup("cmb3").getItemCount() == 2)
        app.lookup("cmb3").selectItem(1);
    
    util.Control.redraw(app, "grpSearch");
    
    // 3. 이전검색 그리드 데이터셋 클리어
    util.DataSet.clear(app, "dsEduSchdlDtlList");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    
    var cmb2 = e.control;
    var cmb3 = app.lookup("cmb3");
    
    var objDs = app.lookup("dsResrce");
    
    //    objDs.clearFilter();
    
    //    if (cmb2.value != '') {
    //        objDs.setFilter("INST_NO == " + cmb2.value + " || INST_NO == ''");
    //    }
    
    //    if (objDs.getRowCount() == 1 || cmb2.value == '') {
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else
        cmb3.selectItem(0);
    //    } else if (objDs.getRowCount() > 1) {
    //        cmb3.selectItem(1);
    //    }
}

/*
 * "전체삭제" 버튼(btnAllDel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAllDelClick(e) {
    
    var btnAllDel = e.control;
    
    // 그리드 데이터 변경사항 체크
    //    if (util.Grid.isModified(app, "grdList", "CRM")) {
    //        return false;
    //    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doAllDel();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e) {
    var cmb6 = e.control;
    var cmb3 = app.lookup("cmb3");
    
    if (cmb3.getItemCount() == 2)
        cmb3.selectItem(1);
    else
        cmb3.selectItem(0);
}