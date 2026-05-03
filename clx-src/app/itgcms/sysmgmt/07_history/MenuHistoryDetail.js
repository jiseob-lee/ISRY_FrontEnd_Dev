/************************************************
 * @파일명 : ProgramHistoryDetail.js
 * @프로그램명 :  
 * @작성자 : Park.Kyu.Young
 * @작성일자: 2022. 4. 18. 오후 4:08:12
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.3. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, ["grpData2"]);
           
        }
    });

    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue["rowData"]) {
    	
        console.log(voInitValue);
    	
        /**@type cpr.data.DataMap*/
        var dmData = app.lookup("dmData");      
        dmData.build(voInitValue["rowData"]);

    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	
	app.close();
}
