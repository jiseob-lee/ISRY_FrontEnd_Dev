/************************************************
 * @파일명 : ngtmWorkEtxpyAply.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 11. 오후 1:49:45
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
                var txt = " 월간 총근무시간 합계"
                var dsList = app.lookup('dsList');
                if (dsList.getRowCount() == 0){
                    app.lookup("TOT_TIME").value = 0;
                    app.lookup("TOT_AAMT").value = 0;
                }else{
                    var ssum = dsList.getColumnData('SSUM')[0];
                    var aamt = dsList.getColumnData('AAMT')[0];
                    app.lookup("TOT_TIME").value = ssum;
                    app.lookup("TOT_AAMT").value = aamt;
                    txt = dsList.getColumnData('USER_ID')[0]+" / "+dsList.getColumnData('USER_FLNM')[0]+txt;
                }
                console.log("txt : "+txt);
                app.lookup("opt1").value = txt;
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");

			}
			
			var vcGrp3 = app.lookup("grp3").getLayout();
            var dsList3 = app.lookup('dsList3');
            if (dsList3.getColumnData('CCNT')[0] > 0){
                app.lookup("btnSave").enabled = false;
                vcGrp3.setColumnVisible(0, true);
                vcGrp3.setColumnVisible(1, false);  
            } else {
                setViewItem();
            }
            
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
    app.lookup("dmSave").setValue("GIVE_YM"         , app.lookup("dmSearch").getValue("YYYYMM") );
    app.lookup("dmSave").setValue("CONSTT_ID"       , app.lookup("dsList").getValue(0, "USER_ID") );
    app.lookup("dmSave").setValue("NIGHT_WORK_HR"   , app.lookup("dsList").getValue(0, "SSUM") );
    app.lookup("dmSave").setValue("PENSN_SUM_AMT"   , app.lookup("dsList").getValue(0, "AAMT") );
    
    // 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
        if(!ValueUtil.isNull(returnValue)){
            
        }
            
    }, initValue);   
}

function setViewItem(){
    var currentYmd = moment().format("YYYYMMDD");
    var currentYM = moment().format("YYYYMM");
    var inqDay = app.lookup("dtiYYYYMM").value;
    var aday = Number(currentYmd.substr(6,2));
    console.log(aday);
    console.log(currentYmd, currentYM, inqDay, aday);
    
    var vcGrp3 = app.lookup("grp3").getLayout();
    if (inqDay > currentYM) {
        
        vcGrp3.setColumnVisible(0, true);
        vcGrp3.setColumnVisible(1, false);
        app.lookup("btnSave").enabled = false;
        
    } else if (inqDay == currentYM) {
        
        vcGrp3.setColumnVisible(0, true);
        vcGrp3.setColumnVisible(1, false);
        app.lookup("btnSave").enabled = true;
        
    } else {
        
        vcGrp3.setColumnVisible(0, false);
        vcGrp3.setColumnVisible(1, true);
        app.lookup("btnSave").enabled = true;
        
    }
    
//    if(currentYM > inqDay) {
//        console.log(currentYM > inqDay);
//        if (aday > 7) {
//            vcGrp3.setColumnVisible(0, true);
//            vcGrp3.setColumnVisible(1, false);
//            app.lookup("btnSave").enabled = false;   
//        }else{
//            vcGrp3.setColumnVisible(0, false);
//            vcGrp3.setColumnVisible(1, true);
//            app.lookup("btnSave").enabled = true;   
//        }
//    } else {
//        console.log(currentYM > inqDay);
//        vcGrp3.setColumnVisible(0, true);
//        vcGrp3.setColumnVisible(1, false);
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
    
    doList();
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	doList();
	
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    
    app.lookup("dtiYYYYMM").value = moment().format("YYYYMM");
    
//    doList();
}

/*
 * "신청" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dsNgtmWorkListCnt = app.lookup("dsList").getRowCount();
    var vcInqDay = app.lookup("dtiYYYYMM");
    var vcInqDayVal = vcInqDay.value;
    
    if (dsNgtmWorkListCnt > 0){
        
        util.Msg.confirm(app, vcInqDayVal.substring(0, 4) + "년 " + vcInqDayVal.substring(4) + "월 야간수당을 신청하시겠습니까?", null, function(){
            doSave();
        }, function() {
            vcInqDay.focus();
        }, "안내");
        
    } else {
        
        util.Msg.alert(app, "야간 근무 내역이 존재하지 않아 신청 불가능합니다.", null, function(){
            vcInqDay.focus();
        }, "알림");
        
    }
}
