/************************************************
 * @파일명 : drmgs_errinfolist_doc.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 5. 17. 오후 3:35:04
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 : Kim.Myeong.Hee
 * - 디자인 : lee.sangtek 2022-06-20
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    console.log("dmSearch = ", app.lookup("dmSearch").getDatas());
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            var dsList = app.lookup("dsList");
            for(var i = 0; i < dsList.getRowCount(); i++){
                dsList.setValue(i, "STDNT_BRTH_YMD"         , dateForm(dsList.getValue(i, "STDNT_BRTH_YMD")));
                dsList.setValue(i, "STDNT_MBL_TELNO_ENCPT"  , tellForm(dsList.getValue(i, "STDNT_MBL_TELNO_ENCPT")));
                dsList.setValue(i, "STDNT_ADDR"             , dsList.getValue(i, "STDNT_ADDR").replaceAll("\n", " "));
                dsList.setValue(i, "STTY_AGT_CTTPC_TELNO"   , tellForm(dsList.getValue(i, "STTY_AGT_CTTPC_TELNO")));
            }
            
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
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

    var voInitValue = app.getHostProperty("initValue");
    console.log("voInitValue = ", voInitValue);
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        var mngsn = voInitValue.MNG_SN;
        var enfsnNo = voInitValue.ENFSN_NO;
        
        var dmSearch = app.lookup("dmSearch");
        dmSearch.setValue("MNG_SN", mngsn);
        dmSearch.setValue("ENFSN_NO", enfsnNo);
        util.Submit.send(app, "subOnLoad", function(pbSuccess){
            doList();
        });
    }
}

/*
 * "목록" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}

/*
 * "닫기" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    
    var btn7 = e.control;
    app.close();
    
}

// 생년월일 0000-00-00 변경
function dateForm(brdt){
    var dt = "";
    if(brdt.length == 8){
        dt = brdt.substr(0, 4) + "-" + brdt.substr(4, 2) + "-" + brdt.substr(6, 2);    
    } else {
        dt = brdt;
    }
    return dt;
}

// 전화번호 000-0000-0000 변경
function tellForm(tellNo){
    var telNo = "";
    if(tellNo.length == 11){
        telNo = tellNo.substr(0, 3) + "-" + tellNo.substr(3, 4) + "-" + tellNo.substr(7, 4);
    } else if(tellNo.length == 10){
        if(tellNo.substr(0, 2) == "02"){
            telNo = tellNo.substr(0, 2) + "-" + tellNo.substr(2, 4) + "-" + tellNo.substr(6, 4);    
        } else {
            telNo = tellNo.substr(0, 3) + "-" + tellNo.substr(3, 3) + "-" + tellNo.substr(6, 4);
        }
        
    } else {
        telNo = tellNo;
    }
    return telNo;
}
