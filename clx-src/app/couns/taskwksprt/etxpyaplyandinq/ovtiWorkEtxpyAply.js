/************************************************
 * @파일명 : ovtiWorkEtxpyAply.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 11. 오후 4:06:45
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var nwYear = moment().format("YYYY");
var nwMonth = moment().format("MM");
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
			    
			    app.getContainer().scrollTo(0, 0);
			    
			    // 년간 시간외 근무 수당 신청 내역 중 조회일자 기준으로 신청된 내역이 있으면 '신청'버튼 visible 처리
                var dsList4 = app.lookup('dsList4');
                
                if (dsList4.getRowData(0).CCNT != 0){
                    app.lookup("btnSave").enabled = false;
                }
			    
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
                var vmSearch = app.lookup("dmSearch");
                
			    // 주간시간외근무신청 data 데이터맵(dmWeekSave)에 추가
                var vmWeekSave = app.lookup("dmWeekSave");
                var vsDsList = app.lookup("dsList");
                
                console.log(vsDsList.getRowCount());
                
                if(vsDsList.getRowCount() != 0) {
                    vmWeekSave.setValue("RLVT_YM", vmSearch.getValue("YYYYMM"));
                    vmWeekSave.setValue("USER_ID", util.Auth.getUserInfo(app, "USER_ID"));
                    vmWeekSave.setValue("OVTIME_WORK_SHAPE_SE_CD", "1");
                    vmWeekSave.setValue("EXCESS_WORK_HR", vsDsList.getValue(0, "SSUM"));
                    vmWeekSave.setValue("PENSN_RCGNTN_HR", vsDsList.getValue(0, "RCGNTN_HR"));
                    vmWeekSave.setValue("PENSN_SUM_AMT", vsDsList.getValue(0, "RCGNTN_AMT"));
                } 
                
                // 야간시간외근무신청 data 데이터맵(dmNightSave)에 추가
                var vmNightSave = app.lookup("dmNightSave");
                var vsDsList2 = app.lookup("dsList2");
                
                console.log(vsDsList2.getRowCount());

                if(vsDsList2.getRowCount() != 0) {
                    vmNightSave.setValue("RLVT_YM", vmSearch.getValue("YYYYMM"));
                    vmNightSave.setValue("USER_ID", util.Auth.getUserInfo(app, "USER_ID"));
                    vmNightSave.setValue("OVTIME_WORK_SHAPE_SE_CD", "2");
                    vmNightSave.setValue("EXCESS_WORK_HR", vsDsList2.getValue(0, "SSUM"));
                    vmNightSave.setValue("PENSN_RCGNTN_HR", vsDsList2.getValue(0, "RCGNTN_HR"));
                    vmNightSave.setValue("PENSN_SUM_AMT", vsDsList2.getValue(0, "RCGNTN_AMT"));
                }
                
                console.log(vmWeekSave.getDatas());
                console.log(vmNightSave.getDatas());
                
                util.Control.redraw(app, "grp6");
			    
			    // 년간 시간외 근무 수당 신청 내역 중 조회일자 기준으로 신청된 내역이 있으면 '신청'버튼 visible 처리
                var dsList4 = app.lookup('dsList4');
                var vcGrp1 = app.lookup("grp1").getLayout();
                if (dsList4.getRowData(0).CCNT != 0){
                    vcGrp1.setColumnVisible(0, true);
                    vcGrp1.setColumnVisible(1, false);
                    app.lookup("btnSave").enabled = false;
                } else {
                    setViewItem();
                } 
                
				// 조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		} 
	});
}

function setViewItem(){
    var currentYmd = moment().format("YYYYMMDD");
    var currentYM = moment().format("YYYYMM");
    var inqDay = app.lookup("dtiYYYYMM").value;
    var aday = Number(currentYmd.substr(6,2));
    var vcGrp1 = app.lookup("grp1").getLayout();
    console.log(aday);
    console.log(currentYmd, currentYM, inqDay, aday);
    console.log("inqDay > currentYM ::: " + inqDay > currentYM);
    console.log("inqDay < currentYM ::: " + inqDay < currentYM);
    
    if (inqDay > currentYM) {
        
        vcGrp1.setColumnVisible(0, true);
        vcGrp1.setColumnVisible(1, false);
        app.lookup("btnSave").enabled = false;
        
    } else if (inqDay == currentYM) {
        
        vcGrp1.setColumnVisible(0, true);
        vcGrp1.setColumnVisible(1, false);
        app.lookup("btnSave").enabled = true;
        
    } else {
        
        vcGrp1.setColumnVisible(0, false);
        vcGrp1.setColumnVisible(1, true);
        app.lookup("btnSave").enabled = true;
        
    }

//    if(currentYM > inqDay){
//        console.log(currentYM > inqDay);
//        if (aday > 7) {
//            vcGrp1.setColumnVisible(0, true);  
//            vcGrp1.setColumnVisible(1, false);  
//            app.lookup("btnSave").enabled = false;   
//        }else{
//            vcGrp1.setColumnVisible(0, false);   
//            vcGrp1.setColumnVisible(1, true);   
//            app.lookup("btnSave").enabled = true;   
//        }
//    } else {
//        console.log(currentYM > inqDay);
//        vcGrp1.setColumnVisible(0, true);  
//        vcGrp1.setColumnVisible(1, false);  
//        app.lookup("btnSave").enabled = false;
//    }
    
    util.Control.redraw(app, "grpData");
    
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
    app.lookup("dtiYYYYMM").value = moment().format("YYYYMM");
    app.lookup("dmSearch").setValue("DEPT_CD", util.Auth.getUserInfo(app, "DEPT_CD"));
    
//    setViewItem();

	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			doList();
		}
	});
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
    app.lookup("dtiYYYYMM").value = moment().format("YYYYMM");
    
    util.Control.redraw(app, "grpSearch");

}

/*
 * "신청" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dsWeekOvtiWorkListCnt = app.lookup("dsList").getRowCount();
    var dsNightOvtiWorkListCnt = app.lookup("dsList2").getRowCount();
    var vcInqDay = app.lookup("dtiYYYYMM");
    var vcInqDayVal = vcInqDay.value;
    
    if ((dsWeekOvtiWorkListCnt + dsNightOvtiWorkListCnt) > 0 ) {
        
        util.Msg.confirm(app, vcInqDayVal.substring(0, 4) + "년 " + vcInqDayVal.substring(4) + "월 시간외수당을 신청하시겠습니까?", null, function(){
            doSave();
        }, function(){
            vcInqDay.focus();
        }, "안내");
        
    } else {
        
        util.Msg.alert(app, "시간외 근무 내역이 존재하지 않아 신청이 불가능합니다.", null, function(){
            vcInqDay.focus();
        }, "알림");
    }
    
}
